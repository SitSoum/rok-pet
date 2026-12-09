# Rok Pet: user flow diagrams

Screens are the routes in `apps/web/src/app`.

## 1. Owner: lost pet to reunion

```mermaid
flowchart TD
    A([Open Rok Pet /]) --> B{Signed in?}
    B -- No --> C[/sign-in: Google/]
    C --> D{Phone confirmed?}
    B -- Yes --> D
    D -- No --> E[/me/phone: get 6-digit code<br/>from Telegram bot/]
    E --> F
    D -- Yes --> F[/post/lost: form/]
    F --> F1[Step 1 Photos: up to 3, pick main]
    F1 --> F2[Step 2 About: type, sex, name,<br/>colours, collar, marks, secret mark, reward]
    F2 --> F3[Step 3 Where: map pin, landmark<br/>or GPS collar, seen time]
    F3 --> F4[Step 4 Check and post]
    F4 --> G[/posts/id/done/]
    G --> G1[Download poster /posts/id/poster]
    G --> H[[Worker finds likely matches]]
    H --> I[Email + Telegram: new match]
    I --> J[/alerts: list of matches/]
    J --> K{Looks like my pet?}
    K -- No --> K1[Mark 'Not mine'] --> J
    K -- Maybe --> K2[Mark 'Checked'] --> J
    K -- Yes --> L[/claims/new: answer the<br/>secret-mark question + optional photo/]
    L --> M[/claims/id: waiting up to 3 days/]
    M --> N{Finder answer}
    N -- Yes --> O[Phone numbers shown<br/>both posts 'matched']
    N -- No --> J
    N -- No answer --> P[Claim expired] --> J
    O --> Q[Meet, pet comes home]
    Q --> R[/posts/id/home: close as 'home'/]
    R --> S([Done])
```

## 2. Finder: found a pet

```mermaid
flowchart TD
    A([Open /post/found]) --> B[Photos, about the pet,<br/>where it is now, place and time]
    B --> C{Signed in?}
    C -- Yes --> D{Phone confirmed?}
    D -- Yes --> E[Report is live and checked]
    D -- No --> P[/me/phone/] --> E
    C -- No --> F[Enter email only]
    F --> G[Report is live: 'Not checked yet']
    G --> H[Email with /finish/token link]
    H --> I[/finish/token: sign in with Google/]
    I --> P
    E --> J[[Worker matches against lost posts]]
    J --> K[Owner sends a claim]
    K --> L[Email / Telegram to finder]
    L --> M[/claims/id/answer: read owner's answer/]
    M --> N{Is it their pet?}
    N -- Yes --> O[Phone numbers shared<br/>posts 'matched']
    N -- No --> Q[Claim 'no', owner told]
    O --> R([Hand pet back])
```

## 3. Visitor: search and alerts

```mermaid
flowchart TD
    A([Home /]) --> B{How to look?}
    B --> C[/search: filters kind, type,<br/>colour, date, distance/]
    B --> D[/map: pins nearby/]
    B --> E[/search/photo: upload a photo/]
    C --> F[Post card list]
    D --> F
    E --> F
    F --> G[/posts/id: details, gallery, place/]
    G --> H{Next}
    H -- Report --> I[ReportSheet: reason] --> J[/posts/id/reported/]
    H -- Contact --> K[Sign in to claim or post]
    C --> L[Save this search]
    L --> M[/saved/new: email + alerts on/]
    M --> N[[Hourly worker emails new matching posts]]
    N --> O{Still want them?}
    O -- No --> P[/stop/token: alerts off/]
    O -- Yes --> N
```

## 4. Staff: moderation

```mermaid
flowchart TD
    A([/admin dashboard]) --> B[/admin/reports: open queue/]
    B --> C[Open post /admin/posts/id]
    C --> D{Decision}
    D -- Bad post --> E[Hide with reason<br/>reports -> 'acted']
    D -- OK --> F[Dismiss reports<br/>reports -> 'dismissed']
    E --> G[(admin_actions log)]
    F --> G
    C --> H[Owner /admin/users/id]
    H --> I[Show phone] --> G
    H --> J{Admin only}
    J -- Ban / unban with reason --> G
    A --> K[/admin/landmarks: add / fix/] --> G
    A --> L[/admin/claims: watch claims/]
    A --> M[/admin/log: who did what/]
```
