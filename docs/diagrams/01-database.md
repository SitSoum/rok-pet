# Rok Pet: database diagram

PostgreSQL 16 with PostGIS (points, SRID 4326) and pgvector (1,024-number DINOv2 photo fingerprints).
Source: `packages/db/src/schema.ts` and `packages/db/src/auth-schema.ts` (Better Auth tables).
Every time is `timestamptz`, stored in UTC.

```mermaid
erDiagram
    user ||--o{ session : "has"
    user ||--o{ account : "signs in with"
    user ||--o{ posts : "owns"
    user ||--o{ claims : "makes"
    user ||--o{ saved_searches : "saves"
    user ||--o{ abuse_reports : "files"
    user ||--o{ admin_actions : "does (staff)"
    user ||--o| telegram_nudges : "gets reminders"
    user |o..o| telegram_links : "phone_number"

    landmarks ||--o{ posts : "near"
    posts ||--o{ photos : "has 1-3"
    photos ||--o| photo_embeddings : "fingerprint"
    posts ||--o{ matches : "lost_post_id"
    posts ||--o{ matches : "found_post_id"
    matches ||--o{ claims : "claimed through"
    posts ||--o{ abuse_reports : "reported in"

    user {
        text id PK
        text name
        text email UK
        boolean email_verified
        text image
        text role "user | staff | admin"
        boolean banned
        text ban_reason
        timestamptz ban_expires
        text phone_number UK
        boolean phone_number_verified
        text locale "en | km"
        timestamptz created_at
        timestamptz updated_at
    }

    session {
        text id PK
        text user_id FK
        text token UK
        timestamptz expires_at
        text ip_address
        text user_agent
        text impersonated_by
    }

    account {
        text id PK
        text user_id FK
        text account_id
        text provider_id "google"
        text access_token
        text refresh_token
        text id_token
        text scope
    }

    verification {
        text id PK
        text identifier
        text value
        timestamptz expires_at
    }

    telegram_links {
        text phone_number PK
        text chat_id
        timestamptz linked_at
    }

    landmarks {
        uuid id PK
        text name_en
        text name_km
        landmark_kind kind "market | school | pagoda | hospital | park | other"
        geometry point "Point 4326, GiST"
        text osm_id
    }

    posts {
        uuid id PK
        post_kind kind "lost | found"
        post_status status "live | matched | home | closed"
        text owner_id FK "null for a guest finder"
        text guest_email
        text finish_token UK
        text guest_locale
        pet_type pet_type "dog | cat"
        pet_sex sex "male | female | unknown"
        text name
        text breed
        text_array colours "GIN"
        boolean has_collar
        text public_marks
        text secret_mark "lost only, never sent out"
        pet_now pet_now "found only"
        integer reward_usd
        geometry point "Point 4326, GiST"
        text place_text
        uuid landmark_id FK
        boolean from_gps_collar
        timestamptz seen_at
        timestamptz finished_at "phone check passed"
        timestamptz hidden_at
        text hidden_reason
        timestamptz closed_at
    }

    photos {
        uuid id PK
        uuid post_id FK
        smallint position "1-3, unique per post"
        boolean is_main
        text storage_key "photos/uuid.webp"
    }

    photo_embeddings {
        uuid photo_id PK, FK
        vector embedding "1024, HNSW cosine"
        text model
    }

    matches {
        uuid id PK
        uuid lost_post_id FK
        uuid found_post_id FK
        real score "cosine 0-1, never shown raw"
        integer distance_m
        match_status status "new | checked | not_mine"
        timestamptz emailed_at
        timestamptz telegram_at
        timestamptz seen_at
    }

    telegram_nudges {
        text user_id PK, FK
        uuid round
        integer reminders "max 4"
        timestamptz last_sent_at
    }

    claims {
        uuid id PK
        uuid match_id FK "one waiting per match"
        text owner_id FK
        text answer_text
        text answer_photo_key
        claim_status status "waiting | yes | no | expired"
        timestamptz expires_at "+3 days"
        timestamptz answered_at
    }

    saved_searches {
        uuid id PK
        text user_id FK "null for a visitor"
        text email
        text locale
        jsonb filters
        vector embedding "1024, photo search"
        geometry point
        real radius_km
        boolean alerts_on
        text stop_token
        timestamptz active_until "+30 days"
        timestamptz last_emailed_at
    }

    abuse_reports {
        uuid id PK
        uuid post_id FK
        text reporter_id FK "null for a guest"
        report_reason reason "asks_for_money | fake_photo | not_a_pet_post | other"
        text details
        report_status status "open | dismissed | acted"
    }

    admin_actions {
        uuid id PK
        text staff_id FK
        text action "hide_post | restore_post | ban_user | show_phone ..."
        text target_type
        text target_id
        text reason
    }
```

## Notes

- `matches` has a unique pair `(lost_post_id, found_post_id)`.
- `claims` allows only one `waiting` claim per match (partial unique index).
- `abuse_reports` lets a signed-in person report a post once (`post_id, reporter_id` unique).
- `admin_actions` is written in the same transaction as the staff change it records.
- `pg-boss` keeps its job tables in its own `pgboss` schema (not shown).
