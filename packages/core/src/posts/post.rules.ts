import { z } from 'zod';
import { containsPhoneNumber } from '../accounts/phone';
import { inCambodia } from '../shared/geo';
import { MAX_PHOTOS } from '../shared/rules';

// The same zod rules run in the form (before sending) and in the API (before saving).

// =========================
// CHOICES
// =========================
export const PET_TYPES = ['dog', 'cat'] as const;
export const SEXES = ['male', 'female', 'unknown'] as const;
export const COLOURS = ['brown', 'black', 'white', 'grey', 'orange', 'cream'] as const;
export const PET_NOW = ['with_finder', 'still_there', 'vet_or_shelter', 'ran_off'] as const;
export const POST_KINDS = ['lost', 'found'] as const;

export type PetType = (typeof PET_TYPES)[number];
export type Colour = (typeof COLOURS)[number];
export type PostKind = (typeof POST_KINDS)[number];

// Swatch colours for the colour picker
export const COLOUR_HEX: Record<Colour, string> = {
  brown: '#8b5a2b',
  black: '#262626',
  white: '#ffffff',
  grey: '#8f8f8f',
  orange: '#e8963c',
  cream: '#ecd9b0',
};

// =========================
// FIELDS
// =========================
// Free text never carries a phone number (FR-16): numbers are shared only after a claim is accepted.
export const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => !containsPhoneNumber(v), { message: 'no_phone_in_text' });

const optionalText = (max: number) =>
  text(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const photoKey = z.string().regex(/^photos\/[0-9a-f-]{36}\.webp$/, 'bad_photo');

const shared = {
  petType: z.enum(PET_TYPES),
  sex: z.enum(SEXES).default('unknown'),
  colours: z.array(z.enum(COLOURS)).max(COLOURS.length).default([]),
  hasCollar: z.boolean().nullish(),
  publicMarks: optionalText(200),
  lat: z.number(),
  lng: z.number(),
  placeText: text(120).pipe(z.string().min(2, 'place_required')),
  landmarkId: z.uuid().nullish(),
  fromGpsCollar: z.boolean().default(false),
  // the form sends an ISO string from the time field
  seenAt: z.coerce.date(),
  // uploaded first through POST /api/photos; the first one is the main photo
  photoKeys: z.array(photoKey).min(1, 'photo_required').max(MAX_PHOTOS),
};

function checkPlaceAndTime(v: { lat: number; lng: number; seenAt: Date }, ctx: z.RefinementCtx) {
  if (!inCambodia(v)) ctx.addIssue({ code: 'custom', path: ['lat'], message: 'outside_cambodia' });
  const now = Date.now();
  if (v.seenAt.getTime() > now + 10 * 60_000) ctx.addIssue({ code: 'custom', path: ['seenAt'], message: 'time_in_future' });
  if (v.seenAt.getTime() < now - 365 * 86_400_000) ctx.addIssue({ code: 'custom', path: ['seenAt'], message: 'time_too_old' });
}

// =========================
// LOST POST
// =========================
export const lostPostInput = z
  .object({
    ...shared,
    name: optionalText(40),
    breed: optionalText(60),
    // never shown to anyone (FR-6); the owner repeats it in a claim
    secretMark: text(200).pipe(z.string().min(3, 'secret_required')),
    // optional, small, never the headline
    rewardUsd: z.number().int().min(0).max(10_000).nullish(),
  })
  .superRefine(checkPlaceAndTime);
export type LostPostInput = z.infer<typeof lostPostInput>;

// =========================
// FOUND REPORT
// =========================
export const foundPostInput = z
  .object({
    ...shared,
    petNow: z.enum(PET_NOW),
    // only for a finder who is not signed in (FR-7)
    guestEmail: z.email().optional(),
  })
  .superRefine(checkPlaceAndTime);
export type FoundPostInput = z.infer<typeof foundPostInput>;

// =========================
// LIST FILTERS
// =========================
export const listFilters = z.object({
  kind: z.enum(POST_KINDS).optional(),
  petType: z.enum(PET_TYPES).optional(),
  sex: z.enum(SEXES).optional(),
  colour: z.enum(COLOURS).optional(),
  withinKm: z.coerce.number().min(0.5).max(50).optional(),
  since: z.enum(['today', 'week', 'month']).optional(),
  q: z.string().trim().max(60).optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  sort: z.enum(['nearest', 'newest']).default('nearest'),
  page: z.coerce.number().int().min(1).max(50).default(1),
});
export type ListFilters = z.infer<typeof listFilters>;
