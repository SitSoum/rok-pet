# Rok Pet: state machine diagrams

States come from the enums in `packages/db/src/schema.ts`; transitions from the services in `packages/core`.

## 1. Post (`posts.status` + `hidden_at` + `finished_at`)

```mermaid
stateDiagram-v2
    [*] --> Unchecked: guest finder posts found report<br/>(owner_id null, finish_token set)
    [*] --> Live: signed-in user posts<br/>(phone confirmed)

    state "Live (not checked yet)" as Unchecked
    Unchecked --> Live: finder signs in + passes phone check<br/>(finished_at set, token cleared)

    Live --> Matched: finder answers claim "yes"
    Live --> Home: owner closes "pet is home"
    Live --> Closed: owner closes "no longer looking"
    Matched --> Home: owner closes "pet is home"
    Matched --> Closed: owner closes

    Home --> [*]
    Closed --> [*]

    Live --> HiddenByStaff: staff hides (reason)
    Matched --> HiddenByStaff: staff hides (reason)
    HiddenByStaff --> Live: staff restores (reason)
    Live --> HiddenByBan: admin bans the owner
    Matched --> HiddenByBan: admin bans the owner
    HiddenByBan --> Live: admin unbans the owner

    note right of HiddenByStaff
        hidden_at is set on top of the status;
        only the owner and staff can still see it.
        A waiting claim on a hidden or closed post
        can no longer be answered.
    end note
    note right of HiddenByBan
        hidden_reason = "Owner banned";
        unban brings back only these posts
    end note
    note right of Home
        home and closed stop matching and alerts
    end note
```

## 2. Match (`matches.status`)

```mermaid
stateDiagram-v2
    [*] --> New: find-matches job pairs a lost and a found post<br/>(score >= 0.55, or top 3 above 0.15, within 15 km)
    New --> Checked: owner taps "Checked"
    New --> NotMine: owner taps "Not mine"
    New --> Checked: claim accepted by finder
    Checked --> NotMine: owner taps "Not mine"
    NotMine --> [*]
    Checked --> [*]

    state "not_mine" as NotMine
    note right of New
        email + Telegram sent once;
        Telegram reminder every 15 min, at most 4,
        until seen_at is set
    end note
```

## 3. Claim (`claims.status`)

```mermaid
stateDiagram-v2
    [*] --> Waiting: owner answers secret-mark question<br/>(expires_at = now + 3 days)
    Waiting --> Yes: finder taps "Yes, it's theirs"
    Waiting --> No: finder taps "No"
    Waiting --> Expired: expire-claims job (every 15 min)<br/>after expires_at
    Yes --> [*]: both posts "matched",<br/>phone numbers shared
    No --> [*]
    Expired --> [*]

    note right of Waiting
        only one waiting claim per match;
        a tap after expiry changes nothing
    end note
```

## 4. Abuse report (`abuse_reports.status`)

```mermaid
stateDiagram-v2
    [*] --> Open: anyone reports a post
    Open --> Acted: staff hides the post
    Open --> Dismissed: staff dismisses the reports
    Acted --> [*]
    Dismissed --> [*]
```

## 5. Saved search alerts

```mermaid
stateDiagram-v2
    [*] --> Active: saved (alerts_on, active_until = now + 30 days)
    Active --> Active: hourly send-alerts emails new matching posts
    Active --> Stopped: "stop alerts" link (stop_token)
    Active --> Ended: active_until passed
    Stopped --> [*]
    Ended --> [*]
```

## 6. User account

```mermaid
stateDiagram-v2
    [*] --> SignedIn: Google sign-in
    SignedIn --> PhoneConfirmed: 6-digit code from Telegram bot
    PhoneConfirmed --> Banned: admin bans (reason)
    SignedIn --> Banned: admin bans (reason)
    Banned --> PhoneConfirmed: admin unbans (reason)

    note right of PhoneConfirmed
        needed before a post goes live
        or a guest report gets checked
    end note
```
