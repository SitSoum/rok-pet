# Rok Pet: system architecture

One Bun/TypeScript monorepo, started with one Docker Compose command (`docker compose --profile app up`).

```mermaid
flowchart LR
    subgraph Clients
        phone["Phone browser<br/>(owner, finder, visitor)"]
        staffpc["Staff / admin browser"]
        tg["Telegram app"]
    end

    subgraph Compose["Docker Compose: rokpet"]
        subgraph web["web: Next.js 16 (apps/web)"]
            pages["Pages<br/>(public) (auth) (user) (admin)<br/>TanStack Query + Zustand draft"]
            api["API route handlers<br/>/api/posts, /claims, /matches,<br/>/search/photo, /saved-searches, /admin/*"]
            auth["Better Auth<br/>Google + phone OTP + admin roles"]
        end

        subgraph worker["worker: Bun (apps/worker)"]
            jobs["pg-boss jobs<br/>embed-photos, find-matches,<br/>send-email, send-alerts (hourly),<br/>expire-claims (15 min),<br/>telegram-matches"]
            bot["Telegram bot<br/>(phone check, match alerts)"]
        end

        core["packages/core<br/>business rules per feature<br/>(posts, matching, claims, alerts,<br/>moderation, admin, places)"]
        clients["packages/clients<br/>storage, email, embed, telegram"]

        sim["similarity: Go<br/>DINOv2 ONNX -> 1,024 numbers"]
        migrate["migrate (one-shot)<br/>Drizzle migrations"]
        db[("Postgres 16<br/>PostGIS + pgvector<br/>+ pg-boss queue")]
        files[("Photo folder<br/>/data/files")]
    end

    subgraph External["Outside services (free tiers)"]
        google["Google OAuth"]
        brevo["Brevo email"]
        r2["Cloudflare R2<br/>(when R2_BUCKET is set)"]
        osm["OpenFreeMap tiles<br/>+ OSM landmarks import"]
        tgapi["Telegram Bot API"]
    end

    phone -->|HTTPS| pages
    staffpc -->|HTTPS| pages
    pages --> api
    api --> auth
    api --> core
    jobs --> core
    bot --> core
    core --> clients
    core -->|Drizzle SQL| db
    api -->|enqueue job| db
    jobs -->|poll jobs| db

    clients -->|fingerprint photo| sim
    clients --> files
    clients -.-> r2
    clients --> brevo
    clients --> tgapi
    tgapi <--> tg
    auth --> google
    phone -->|map tiles| osm
    migrate --> db
```

## How a lost post turns into a match

```mermaid
sequenceDiagram
    actor Owner
    participant Web as web (Next.js)
    participant DB as Postgres
    participant W as worker (pg-boss)
    participant S as similarity (Go)
    participant Mail as Brevo / Telegram

    Owner->>Web: POST /api/photos (up to 3)
    Web->>Web: strip GPS, save webp to storage
    Owner->>Web: POST /api/posts/lost
    Web->>DB: insert post + photos
    Web->>DB: enqueue embed-photos {postId}
    W->>DB: take embed-photos
    W->>S: photo bytes
    S-->>W: 1,024-number fingerprint
    W->>DB: insert photo_embeddings
    W->>DB: enqueue find-matches {postId}
    W->>DB: nearest other-kind posts (15 km, cosine HNSW)
    W->>DB: insert matches
    W->>Mail: email + batched Telegram alert to owner
```

## Pieces

| Piece | Tech | Job |
|---|---|---|
| `apps/web` | Next.js 16, React, shadcn/ui, MapLibre, next-intl (en, km) | Pages and the REST API. Routes stay thin and call `packages/core`. |
| `apps/worker` | Bun, pg-boss, Telegram bot | Background jobs that retry 3 times with backoff. |
| `packages/core` | TypeScript, zod | Business rules, one folder per feature. The same zod rules run in the form and the API. |
| `packages/db` | Drizzle ORM | Schema and migrations. |
| `packages/clients` | | Storage (local folder or R2), email (Brevo or dev outbox), embed, Telegram. |
| `services/similarity` | Go, ONNX Runtime, DINOv2 large | Turns a photo into a fingerprint for matching and photo search. |
| `db` | Postgres + PostGIS + pgvector | Data, places, fingerprints and the job queue. |
