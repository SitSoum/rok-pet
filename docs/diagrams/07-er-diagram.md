# Rok Pet: ER diagram (conceptual)

`01-database.md` shows the physical tables. This file shows the conceptual model in Chen notation:
entities are rectangles, relationships are diamonds, and attributes are rounded boxes. A double-bordered rectangle is a weak entity.
Cardinality is on each line (1, N, 0..1).
Mermaid has no Chen shapes, so this is drawn as a flowchart.

## 1. Whole model (entities and relationships)

```mermaid
flowchart LR
    USER[USER]
    POST[POST]
    PHOTO[PHOTO]
    EMB[[PHOTO EMBEDDING]]
    LANDMARK[LANDMARK]
    MATCH[MATCH]
    CLAIM[CLAIM]
    SAVED[SAVED SEARCH]
    REPORT[ABUSE REPORT]
    ACTION[ADMIN ACTION]
    TLINK[TELEGRAM LINK]

    R_owns{Owns}
    R_has{Has}
    R_fp{Fingerprinted as}
    R_near{Is near}
    R_lost{Lost side}
    R_found{Found side}
    R_claimed{Claimed through}
    R_makes{Makes}
    R_saves{Saves}
    R_files{Files}
    R_about{Is about}
    R_does{Does}
    R_linked{Linked by phone}

    USER ---|"1"| R_owns ---|"N"| POST
    POST ---|"1"| R_has ---|"1..3"| PHOTO
    PHOTO ---|"1"| R_fp ---|"0..1"| EMB
    POST ---|"N"| R_near ---|"0..1"| LANDMARK

    POST ---|"1 (lost)"| R_lost ---|"N"| MATCH
    POST ---|"1 (found)"| R_found ---|"N"| MATCH
    MATCH ---|"1"| R_claimed ---|"N"| CLAIM
    USER ---|"1"| R_makes ---|"N"| CLAIM

    USER ---|"0..1"| R_saves ---|"N"| SAVED
    USER ---|"0..1"| R_files ---|"N"| REPORT
    REPORT ---|"N"| R_about ---|"1"| POST
    USER ---|"1 (staff)"| R_does ---|"N"| ACTION
    USER ---|"0..1"| R_linked ---|"0..1"| TLINK
```

## 2. Entities with their attributes

### User, Post, Photo, Landmark

```mermaid
flowchart TB
    USER[USER]
    u1([id PK]) --- USER
    u2([name]) --- USER
    u3([email]) --- USER
    u4([role: user / staff / admin]) --- USER
    u5([phone_number]) --- USER
    u6([banned, ban_reason]) --- USER
    u7([locale: en / km]) --- USER

    POST[POST]
    p1([id PK]) --- POST
    p2([kind: lost / found]) --- POST
    p3([status: live / matched / home / closed]) --- POST
    p4([pet_type, sex, name, breed]) --- POST
    p5([colours - multivalued]) --- POST
    p6([public_marks]) --- POST
    p7([secret_mark - lost only]) --- POST
    p8([pet_now - found only]) --- POST
    p9([point, place_text]) --- POST
    p10([seen_at]) --- POST
    p11([reward_usd]) --- POST
    p12([guest_email, finish_token]) --- POST

    PHOTO[PHOTO]
    ph1([id PK]) --- PHOTO
    ph2([position 1-3]) --- PHOTO
    ph3([is_main]) --- PHOTO
    ph4([storage_key]) --- PHOTO

    EMB[[PHOTO EMBEDDING]]
    e1([embedding: 1,024 numbers]) --- EMB
    e2([model]) --- EMB

    LANDMARK[LANDMARK]
    l1([id PK]) --- LANDMARK
    l2([name_en, name_km]) --- LANDMARK
    l3([kind: market / school / pagoda ...]) --- LANDMARK
    l4([point]) --- LANDMARK

    USER ---|1| R1{Owns} ---|N| POST
    POST ---|1| R2{Has} ---|1..3| PHOTO
    PHOTO ---|1| R3{Fingerprinted as} ---|0..1| EMB
    POST ---|N| R4{Is near} ---|0..1| LANDMARK
```

### Match and Claim

```mermaid
flowchart TB
    LOST[POST - lost]
    FOUND[POST - found]
    MATCH[MATCH]
    m1([id PK]) --- MATCH
    m2([score 0-1]) --- MATCH
    m3([distance_m]) --- MATCH
    m4([status: new / checked / not_mine]) --- MATCH
    m5([emailed_at, telegram_at, seen_at]) --- MATCH

    CLAIM[CLAIM]
    c1([id PK]) --- CLAIM
    c2([answer_text]) --- CLAIM
    c3([answer_photo_key]) --- CLAIM
    c4([status: waiting / yes / no / expired]) --- CLAIM
    c5([expires_at, answered_at]) --- CLAIM

    OWNER[USER - owner]

    LOST ---|1| RL{Lost side} ---|N| MATCH
    FOUND ---|1| RF{Found side} ---|N| MATCH
    MATCH ---|1| RC{Claimed through} ---|N| CLAIM
    OWNER ---|1| RM{Makes} ---|N| CLAIM
```

### Alerts, moderation and audit

```mermaid
flowchart TB
    USER[USER]
    POST[POST]

    SAVED[SAVED SEARCH]
    s1([id PK]) --- SAVED
    s2([email, locale]) --- SAVED
    s3([filters]) --- SAVED
    s4([point, radius_km]) --- SAVED
    s5([alerts_on, stop_token]) --- SAVED
    s6([active_until]) --- SAVED

    REPORT[ABUSE REPORT]
    r1([id PK]) --- REPORT
    r2([reason]) --- REPORT
    r3([details]) --- REPORT
    r4([status: open / dismissed / acted]) --- REPORT

    ACTION[ADMIN ACTION]
    a1([id PK]) --- ACTION
    a2([action]) --- ACTION
    a3([target_type, target_id]) --- ACTION
    a4([reason]) --- ACTION
    a5([created_at]) --- ACTION

    TLINK[TELEGRAM LINK]
    t1([phone_number PK]) --- TLINK
    t2([chat_id]) --- TLINK

    USER ---|0..1| RS{Saves} ---|N| SAVED
    USER ---|0..1| RR{Files} ---|N| REPORT
    REPORT ---|N| RA{Is about} ---|1| POST
    USER ---|"1 (staff)"| RD{Does} ---|N| ACTION
    USER ---|0..1| RT{Linked by phone} ---|0..1| TLINK
```

## Business rules in the model

| Rule | Where it shows |
|---|---|
| A post has 1 to 3 photos, one of them main. | POST Has PHOTO (1..3) |
| A guest finder's post has no owner until they sign in. | USER Owns POST is optional on the post side (`owner_id` null) |
| A match always joins one lost post and one found post, and each pair matches once. | MATCH, with its Lost side and Found side relationships |
| Only one claim per match can be waiting at a time. | MATCH Claimed through CLAIM (N, with at most one `waiting`) |
| A visitor can save a search with only an email. | USER Saves SAVED SEARCH is 0..1 on the user side |
| Guests can report posts; a signed-in person reports a post once. | USER Files ABUSE REPORT is 0..1 |
| Every staff change writes an admin action in the same transaction. | USER Does ADMIN ACTION |
| PHOTO EMBEDDING cannot exist without its photo. | Weak entity, deleted with the photo |
