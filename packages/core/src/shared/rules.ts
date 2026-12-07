// Product rules from the prototype deck. Change them here, never in a page.
export const MAX_PHOTOS = 3;
export const PHOTO_MAX_BYTES = 8 * 1024 * 1024;
export const EMBEDDING_DIMENSIONS = 1024;
export const CLAIM_ANSWER_DAYS = 3;
export const UNFINISHED_REPORT_HIDE_HOURS = 48;
export const STILL_LOOKING_REMINDER_DAYS = 30;
export const SAVED_SEARCH_ACTIVE_DAYS = 30;

// Matching: found reports and lost posts of the same pet type, near each other in place and time
export const MATCH_RADIUS_KM = 15;
// Scores are the cosine similarity of the closest photo pair, 0 to 1. A fixed bar alone misses
// true matches: the same dog in a car, a hall and on a lawn scored 0.05 to 0.49 in our test photos.
// So each post also keeps its closest few, and the owner decides ("not mine").
export const MATCH_SURE_SCORE = 0.55; // always a match, shown as "Similar"
export const MATCH_TOP_PER_POST = 3; // the closest few above the floor are matches too, with no word
export const MATCH_FLOOR_SCORE = 0.15; // never a match below this (unrelated photos score about 0)
export const MATCH_VERY_SIMILAR = 0.8; // shown as "Very similar"; the raw score never leaves the server
export const MATCH_MAX_PER_POST = 10;
export const MATCH_FOUND_BEFORE_LOST_DAYS = 2; // a found report a little before the "lost" time still counts
export const MATCH_FOUND_AFTER_LOST_DAYS = 90;

// Telegram match alerts: matches found close together go out as one message; unread ones
// get a reminder every 15 minutes, at most 4 per message
export const TELEGRAM_BATCH_SECONDS = 60;
export const TELEGRAM_REMIND_MINUTES = 15;
export const TELEGRAM_MAX_REMINDERS = 4;

// Photo search: the closest posts first, a looser bar than matching (a person is looking)
export const PHOTO_SEARCH_MIN_SCORE = 0.4;
export const PHOTO_SEARCH_LIMIT = 20;
export const SAVED_SEARCH_MAX_PER_EMAIL = 10;
