# Rok Pet: sequence diagrams

The main flows, message by message. Participants are the real parts of the system:
`web` (Next.js pages and API), `core` (services in `packages/core`), `DB` (Postgres),
`worker` (pg-boss jobs), `similarity` (Go photo service), and the outside services.

## 1. Sign in and confirm phone through Telegram (FR-1, FR-2)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant Web as web (Next.js)
    participant Auth as Better Auth
    participant G as Google OAuth
    participant Bot as Telegram bot (worker)
    participant TG as Telegram
    participant DB as Postgres

    U->>Web: tap "Sign in with Google"
    Web->>Auth: start OAuth
    Auth->>G: redirect
    G-->>Auth: profile (id, email, name)
    Auth->>DB: upsert user + account, insert session
    Auth-->>U: session cookie, back to the page

    Note over U,TG: Phone check (before the first post goes live)
    U->>TG: open Rok Pet bot, tap "Share my phone number"
    TG->>Bot: own contact (user_id matches sender)
    Bot->>DB: upsert telegram_links (phone, chat_id)
    U->>Web: /me/phone: enter phone number
    Web->>Auth: send OTP
    Auth->>DB: find chat_id by phone
    alt no chat for this phone
        Auth-->>U: "Open the Rok Pet bot and share your number first"
    else chat found
        Auth->>TG: send 6-digit code (works 5 min)
        TG-->>U: code
        U->>Web: enter code
        Web->>Auth: verify (max 5 tries)
        Auth->>DB: user.phone_number_verified = true
        Auth-->>U: phone confirmed
    end
```

## 2. Create a lost post, then find matches (FR-5, FR-12, FR-13)

```mermaid
sequenceDiagram
    autonumber
    actor O as Owner
    participant Web as web
    participant Core as core: PostService
    participant St as Photo storage
    participant DB as Postgres
    participant W as worker
    participant Sim as similarity (Go)
    participant M as core: MatchService
    participant Mail as Brevo
    participant TG as Telegram

    loop each photo (1 to 3)
        O->>Web: POST /api/photos
        Web->>Core: savePhoto(file)
        Core->>Core: check type and size, strip GPS, convert to webp
        Core->>St: put photos/uuid.webp
        Web-->>O: { key }
    end
    O->>Web: POST /api/posts/lost (form + photoKeys)
    Web->>Core: createLostPost(viewer, input)
    Core->>Core: zod rules (no phone in text, in Cambodia, time ok)
    Core->>DB: insert post + photos (status live)
    Core->>DB: enqueue embed-photos {postId}
    Web-->>O: /posts/id/done

    W->>DB: take embed-photos
    W->>M: embedPostPhotos(postId)
    M->>St: get photo bytes
    M->>Sim: photo bytes
    Sim-->>M: 1,024-number fingerprint
    M->>DB: insert photo_embeddings
    M->>DB: enqueue find-matches {postId}

    W->>DB: take find-matches
    W->>M: findMatchesFor(postId)
    M->>DB: other-kind posts, same pet type, within 15 km, closest photo pairs
    M->>M: pickMatches (score >= 0.55, or top 3 above 0.15)
    M->>DB: insert matches (status new)
    M->>DB: enqueue send-email "matchFound"
    M->>DB: enqueue telegram-matches {ownerId} (start after 60 s)
    W->>Mail: send match email
    W->>TG: one message for all new matches, "Seen" button
    loop every 15 min, at most 4, until seen
        W->>TG: reminder
    end
```

## 3. Guest finder sends a found report, then finishes it (FR-7, FR-8)

```mermaid
sequenceDiagram
    autonumber
    actor F as Finder (guest)
    participant Web as web
    participant Core as core: PostService
    participant DB as Postgres
    participant W as worker
    participant Mail as Brevo

    F->>Web: POST /api/posts/found (form + guestEmail)
    Web->>Core: createFoundPost(null, input, locale)
    Core->>DB: insert post (owner null, finish_token, finished_at null)
    Core->>DB: enqueue embed-photos, send-email "finish your report"
    Web-->>F: live, shown as "Not checked yet"
    W->>Mail: email with /finish/token link
    Mail-->>F: email

    F->>Web: open /finish/token
    Web-->>F: sign in with Google, confirm phone
    F->>Web: POST /api/finish/token
    Web->>Core: claimGuestReport(viewer, token)
    Core->>DB: owner_id = finder, finish_token = null, finished_at = now
    Web-->>F: report is checked
```

## 4. Owner claims a found pet, finder answers (FR-14, FR-15, FR-16)

```mermaid
sequenceDiagram
    autonumber
    actor O as Owner
    actor F as Finder
    participant Web as web
    participant C as core: ClaimService
    participant DB as Postgres
    participant W as worker
    participant Mail as Brevo

    O->>Web: POST /api/claims (lostPostId, foundPostId, answerText, photo?)
    Web->>C: createClaim(viewer, input)
    C->>C: phone confirmed? owner of the lost post? both posts open?
    C->>DB: find or create match, last claim
    alt a claim is waiting or already answered
        C-->>O: 409 claim_waiting / claim_closed
    else ok
        C->>DB: insert claim (waiting, expires in 3 days)
        C->>DB: enqueue send-email "claimToFinder"
        Web-->>O: /claims/id (waiting)
        W->>Mail: email to finder (or guest email)
        Mail-->>F: "Someone says this is their pet"
    end

    F->>Web: /claims/id/answer (sees the answer, never the secret mark)
    F->>Web: POST /api/claims/id/answer {yes}
    Web->>C: answerClaim(viewer, id, yes)
    C->>DB: load lost and found posts
    alt a post is closed or hidden
        C-->>F: 409 post_closed (no phone numbers shared)
    else both open
        C->>DB: update claim where waiting and not expired
        alt yes
            C->>DB: both posts -> matched, match -> checked (one transaction)
        end
        C->>DB: enqueue send-email "claimAnswered"
        W->>Mail: email to owner
        Mail-->>O: answer
        Note over O,F: On "yes" each side now sees the other's phone number
    end

    Note over W,DB: Every 15 minutes
    W->>C: expireClaims()
    C->>DB: waiting and past expires_at -> expired
    C->>DB: enqueue send-email to owner
```

## 5. Search by photo (FR-18)

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant Web as web
    participant S as core: PhotoSearchService
    participant Sim as similarity (Go)
    participant DB as Postgres

    V->>Web: POST /api/search/photo (image)
    Web->>S: searchByPhoto(file)
    S->>S: preparePhoto (check, strip GPS)
    S->>Sim: photo bytes
    Sim-->>S: fingerprint + model name
    S->>DB: closestPosts: cosine HNSW, same model, open and not hidden
    DB-->>S: up to 20 posts with score >= 0.4
    S-->>Web: results (no raw scores)
    Web-->>V: look-alike post cards
```

## 6. Saved search alerts and stop link (FR-19, FR-20)

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant Web as web
    participant A as core: SavedSearchService
    participant DB as Postgres
    participant W as worker
    participant Mail as Brevo

    V->>Web: POST /api/saved-searches (filters, email)
    Web->>A: createSavedSearch(viewer or null, input, locale)
    A->>DB: insert (alerts_on, stop_token, active_until = now + 30 days)
    Web-->>V: saved

    Note over W,DB: Every hour
    W->>A: sendSavedSearchAlerts()
    A->>DB: active searches + new posts since last_emailed_at
    A->>DB: enqueue send-email per search, set last_emailed_at
    W->>Mail: alert email with /stop/token link
    Mail-->>V: new posts like your search

    V->>Web: open /stop/token
    Web->>A: stopAlertsByToken(token)
    A->>DB: alerts_on = false
    Web-->>V: "Alerts stopped" (no sign-in needed)
```

## 7. Report a post, staff hides it (FR-21, FR-22, FR-25)

```mermaid
sequenceDiagram
    autonumber
    actor V as Anyone
    actor S as Staff
    participant Web as web
    participant R as core: ReportService
    participant A as core: AdminService
    participant DB as Postgres

    V->>Web: POST /api/posts/id/report (reason, details)
    Web->>R: reportPost(viewer or null, postId, input)
    R->>DB: insert abuse_report (open)
    Web-->>V: /posts/id/reported

    S->>Web: /admin/reports
    Web->>A: getReportQueue(viewer, open)
    A->>A: role is staff or admin (checked on the server)
    A-->>S: reported posts
    S->>Web: POST /api/admin/posts/id/hide {reason}
    Web->>A: hidePost(viewer, id, reason)
    rect rgba(200, 200, 255, 0.2)
        Note over A,DB: one transaction
        A->>DB: post.hidden_at = now, hidden_reason
        A->>DB: open reports -> acted
        A->>DB: insert admin_actions (hide_post, who, why)
    end
    Web-->>S: post hidden
```
