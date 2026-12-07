// Rok Pet database schema.
// Every time is timestamptz and stored in UTC; pages show Phnom Penh time.
// Points are WGS84 (SRID 4326). Photo fingerprints are 1,024 numbers (DINOv2).
import { sql } from 'drizzle-orm';
import {
  boolean,
  geometry,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  vector,
} from 'drizzle-orm/pg-core';
import { user } from './auth-schema';

export * from './auth-schema';

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
const tsz = (name: string) => timestamp(name, { withTimezone: true });
// language for emails: 'en' or 'km' (checked by zod before it gets here)
const locale = () => text('locale').notNull().default('en');
const point = (name: string) => geometry(name, { type: 'point', mode: 'xy', srid: 4326 });

// ---------------- ENUMS ----------------
export const postKind = pgEnum('post_kind', ['lost', 'found']);
export const postStatus = pgEnum('post_status', ['live', 'matched', 'home', 'closed']);
export const petType = pgEnum('pet_type', ['dog', 'cat']);
export const petSex = pgEnum('pet_sex', ['male', 'female', 'unknown']);
export const petNow = pgEnum('pet_now', ['with_finder', 'still_there', 'vet_or_shelter', 'ran_off']);
export const matchStatus = pgEnum('match_status', ['new', 'checked', 'not_mine']);
export const claimStatus = pgEnum('claim_status', ['waiting', 'yes', 'no', 'expired']);
export const reportReason = pgEnum('report_reason', ['asks_for_money', 'fake_photo', 'not_a_pet_post', 'other']);
export const reportStatus = pgEnum('report_status', ['open', 'dismissed', 'acted']);
export const landmarkKind = pgEnum('landmark_kind', ['market', 'school', 'pagoda', 'hospital', 'park', 'other']);

// ---------------- ACCOUNTS ----------------
// user, session, account and verification come from Better Auth (auth-schema.ts,
// made by: bunx @better-auth/cli generate). Roles, bans and phone number live on user.

// Telegram phone check: the bot saves a chat when a person shares their own contact
export const telegramLinks = pgTable('telegram_links', {
  phoneNumber: text('phone_number').primaryKey(),
  chatId: text('chat_id').notNull(),
  linkedAt: tsz('linked_at').notNull().defaultNow(),
});

// ---------------- PLACES ----------------
export const landmarks = pgTable(
  'landmarks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    nameEn: text('name_en').notNull(),
    nameKm: text('name_km'),
    kind: landmarkKind('kind').notNull().default('other'),
    point: point('point').notNull(),
    osmId: text('osm_id'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('landmarks_point_idx').using('gist', t.point)],
);

// ---------------- POSTS (LOST POSTS AND FOUND REPORTS) ----------------
export const posts = pgTable(
  'posts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    kind: postKind('kind').notNull(),
    status: postStatus('status').notNull().default('live'),
    // Null while a finder has not signed in yet (found reports go up first).
    ownerId: text('owner_id').references(() => user.id, { onDelete: 'set null' }),
    guestEmail: text('guest_email'),
    // Secret in the "finish your report" email link. Cleared once the finder signs in.
    finishToken: text('finish_token'),
    // Language of a guest's emails (signed-in people use user.locale).
    guestLocale: text('guest_locale').notNull().default('en'),
    petType: petType('pet_type').notNull(),
    sex: petSex('sex').notNull().default('unknown'),
    name: text('name'),
    breed: text('breed'),
    colours: text('colours').array().notNull().default(sql`'{}'::text[]`),
    hasCollar: boolean('has_collar'),
    publicMarks: text('public_marks'),
    // Lost posts only. Never sent to the browser or shown to staff.
    secretMark: text('secret_mark'),
    petNow: petNow('pet_now'),
    rewardUsd: integer('reward_usd'),
    point: point('point').notNull(),
    placeText: text('place_text').notNull(),
    landmarkId: uuid('landmark_id').references(() => landmarks.id, { onDelete: 'set null' }),
    fromGpsCollar: boolean('from_gps_collar').notNull().default(false),
    seenAt: tsz('seen_at').notNull(),
    // Set when a finder signs in and passes the phone check ("Not checked yet" until then).
    finishedAt: tsz('finished_at'),
    hiddenAt: tsz('hidden_at'),
    hiddenReason: text('hidden_reason'),
    closedAt: tsz('closed_at'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('posts_point_idx').using('gist', t.point),
    index('posts_open_idx').on(t.kind, t.status, t.petType, t.seenAt),
    index('posts_owner_idx').on(t.ownerId),
    index('posts_colours_idx').using('gin', t.colours),
    uniqueIndex('posts_finish_token_uq').on(t.finishToken),
  ],
);

export const photos = pgTable(
  'photos',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    postId: uuid('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    // 1 to 3. The main photo is shown first in lists.
    position: smallint('position').notNull(),
    isMain: boolean('is_main').notNull().default(false),
    storageKey: text('storage_key').notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('photos_post_position_uq').on(t.postId, t.position)],
);

export const photoEmbeddings = pgTable(
  'photo_embeddings',
  {
    photoId: uuid('photo_id').primaryKey().references(() => photos.id, { onDelete: 'cascade' }),
    embedding: vector('embedding', { dimensions: 1024 }).notNull(),
    model: text('model').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('photo_embeddings_hnsw_idx').using('hnsw', t.embedding.op('vector_cosine_ops'))],
);

// ---------------- MATCHING AND CLAIMS ----------------
export const matches = pgTable(
  'matches',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    lostPostId: uuid('lost_post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    foundPostId: uuid('found_post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    // Cosine similarity of the closest photo pair, 0 to 1. Never shown raw.
    score: real('score').notNull(),
    distanceM: integer('distance_m').notNull(),
    status: matchStatus('status').notNull().default('new'),
    emailedAt: tsz('emailed_at'),
    // Sent in a Telegram message (each match goes out once, batched with others found close by)
    telegramAt: tsz('telegram_at'),
    // The owner opened Alerts or tapped "Seen" in Telegram; the reminders stop
    seenAt: tsz('seen_at'),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('matches_pair_uq').on(t.lostPostId, t.foundPostId)],
);

// Telegram reminders for unread matches: one round per message, a reminder every 15 minutes,
// at most 4. A newer message starts a new round, and the old round's reminders stop.
export const telegramNudges = pgTable('telegram_nudges', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  round: uuid('round').notNull(),
  reminders: integer('reminders').notNull().default(0),
  lastSentAt: tsz('last_sent_at').notNull(),
});

export const claims = pgTable(
  'claims',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    matchId: uuid('match_id').notNull().references(() => matches.id, { onDelete: 'cascade' }),
    ownerId: text('owner_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
    answerText: text('answer_text').notNull(),
    answerPhotoKey: text('answer_photo_key'),
    status: claimStatus('status').notNull().default('waiting'),
    expiresAt: tsz('expires_at').notNull(),
    answeredAt: tsz('answered_at'),
    createdAt: createdAt(),
  },
  (t) => [
    index('claims_waiting_idx').on(t.status, t.expiresAt),
    // only one claim per match can wait for the finder's answer
    uniqueIndex('claims_one_waiting_uq').on(t.matchId).where(sql`status = 'waiting'`),
  ],
);

// ---------------- ALERTS ----------------
export const savedSearches = pgTable('saved_searches', {
  id: uuid('id').primaryKey().defaultRandom(),
  // Null for a visitor who saved with only an email.
  userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  locale: locale(),
  filters: jsonb('filters').notNull().default(sql`'{}'::jsonb`),
  embedding: vector('embedding', { dimensions: 1024 }),
  point: point('point'),
  radiusKm: real('radius_km'),
  alertsOn: boolean('alerts_on').notNull().default(true),
  // Secret for the "stop alerts" link in every email.
  stopToken: text('stop_token').notNull().$defaultFn(() => crypto.randomUUID()),
  activeUntil: tsz('active_until').notNull(),
  lastEmailedAt: tsz('last_emailed_at'),
  createdAt: createdAt(),
});

// ---------------- MODERATION ----------------
export const abuseReports = pgTable(
  'abuse_reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    postId: uuid('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    reporterId: text('reporter_id').references(() => user.id, { onDelete: 'set null' }),
    reason: reportReason('reason').notNull(),
    details: text('details'),
    status: reportStatus('status').notNull().default('open'),
    createdAt: createdAt(),
  },
  (t) => [
    index('abuse_reports_open_idx').on(t.status, t.reason, t.createdAt),
    // a signed-in person reports a post once (guests have no id, so this skips them)
    uniqueIndex('abuse_reports_once_uq').on(t.postId, t.reporterId),
  ],
);

// Every staff hide, ban, restore and phone "Show" lands here, in the same transaction.
export const adminActions = pgTable('admin_actions', {
  id: uuid('id').primaryKey().defaultRandom(),
  staffId: text('staff_id').notNull().references(() => user.id),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  reason: text('reason'),
  createdAt: createdAt(),
});
