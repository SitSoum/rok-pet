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
  primaryKey,
  real,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  vector,
} from 'drizzle-orm/pg-core';

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const tsz = (name: string) => timestamp(name, { withTimezone: true });
const point = (name: string) => geometry(name, { type: 'point', mode: 'xy', srid: 4326 });

// ---------------- ENUMS ----------------
export const userRole = pgEnum('user_role', ['user', 'staff', 'admin']);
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

// ---------------- ACCOUNTS (AUTH.JS TABLES + OUR OWN COLUMNS) ----------------
export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name'),
  email: text('email').unique(),
  emailVerified: tsz('email_verified'),
  image: text('image'),
  role: userRole('role').notNull().default('user'),
  phone: text('phone'),
  phoneVerifiedAt: tsz('phone_verified_at'),
  bannedAt: tsz('banned_at'),
  createdAt: createdAt(),
});

export const accounts = pgTable(
  'accounts',
  {
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('provider_account_id').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })],
);

// Database sessions: deleting a row signs the user out at once (used for bans).
export const sessions = pgTable('sessions', {
  sessionToken: text('session_token').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: tsz('expires').notNull(),
});

export const verificationTokens = pgTable(
  'verification_tokens',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: tsz('expires').notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
);

// Telegram phone check: one row per code sent. Codes are stored hashed.
export const phoneChecks = pgTable('phone_checks', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  phone: text('phone').notNull(),
  codeHash: text('code_hash').notNull(),
  wrongTries: smallint('wrong_tries').notNull().default(0),
  expiresAt: tsz('expires_at').notNull(),
  lockedUntil: tsz('locked_until'),
  verifiedAt: tsz('verified_at'),
  createdAt: createdAt(),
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
    ownerId: text('owner_id').references(() => users.id, { onDelete: 'set null' }),
    guestEmail: text('guest_email'),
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
    updatedAt: tsz('updated_at').notNull().defaultNow(),
  },
  (t) => [
    index('posts_point_idx').using('gist', t.point),
    index('posts_open_idx').on(t.kind, t.status, t.petType, t.seenAt),
    index('posts_owner_idx').on(t.ownerId),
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
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('matches_pair_uq').on(t.lostPostId, t.foundPostId)],
);

export const claims = pgTable(
  'claims',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    matchId: uuid('match_id').notNull().references(() => matches.id, { onDelete: 'cascade' }),
    ownerId: text('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    answerText: text('answer_text').notNull(),
    answerPhotoKey: text('answer_photo_key'),
    status: claimStatus('status').notNull().default('waiting'),
    expiresAt: tsz('expires_at').notNull(),
    answeredAt: tsz('answered_at'),
    createdAt: createdAt(),
  },
  (t) => [index('claims_waiting_idx').on(t.status, t.expiresAt)],
);

// ---------------- ALERTS ----------------
export const savedSearches = pgTable('saved_searches', {
  id: uuid('id').primaryKey().defaultRandom(),
  // Null for a visitor who saved with only an email.
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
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
    reporterId: text('reporter_id').references(() => users.id, { onDelete: 'set null' }),
    reason: reportReason('reason').notNull(),
    details: text('details'),
    status: reportStatus('status').notNull().default('open'),
    createdAt: createdAt(),
  },
  (t) => [index('abuse_reports_open_idx').on(t.status, t.reason, t.createdAt)],
);

// Every staff hide, ban, restore and phone "Show" lands here, in the same transaction.
export const adminActions = pgTable('admin_actions', {
  id: uuid('id').primaryKey().defaultRandom(),
  staffId: text('staff_id').notNull().references(() => users.id),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  reason: text('reason'),
  createdAt: createdAt(),
});
