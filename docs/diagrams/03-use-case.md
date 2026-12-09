# Rok Pet: use case diagram

Actors and what each can do. FR numbers point to `docs/requirements.md`.
Mermaid has no UML use-case shape, so use cases are drawn as rounded boxes inside the system boundary.

```mermaid
flowchart LR
    visitor(["👤 Visitor<br/>(not signed in)"])
    finder(["👤 Guest finder<br/>(email only)"])
    user(["👤 Signed-in user<br/>(owner / finder)"])
    staff(["👤 Staff"])
    admin(["👤 Admin"])
    sys(["⚙️ Worker<br/>(system time)"])

    subgraph RokPet["Rok Pet system"]
        direction TB
        UC1(["Browse posts and map (FR-3, FR-17)"])
        UC2(["Search by photo (FR-18)"])
        UC3(["Save a search, get email alerts (FR-19)"])
        UC4(["Stop alerts from email link (FR-20)"])
        UC5(["Report a post (FR-21)"])
        UC6(["Send a found report with email (FR-7, FR-8)"])
        UC7(["Sign in with Google (FR-1)"])
        UC8(["Confirm phone via Telegram code (FR-2)"])
        UC9(["Create a lost post with secret mark (FR-5, FR-6, FR-9)"])
        UC10(["Create a found report (FR-8, FR-9)"])
        UC11(["View likely matches, mark checked / not mine (FR-13)"])
        UC12(["Claim a found pet by answering secret mark (FR-14)"])
        UC13(["Answer a claim yes / no (FR-15)"])
        UC14(["Close post: home or closed (FR-10)"])
        UC15(["Download printable poster (FR-11)"])
        UC16(["Work the reports queue (FR-22)"])
        UC17(["Hide / restore a post with reason (FR-22)"])
        UC18(["Show a user's phone, logged (FR-24)"])
        UC19(["Add / fix landmarks (FR-26)"])
        UC20(["Read the staff action log (FR-25)"])
        UC21(["Ban / unban a user (FR-23)"])
        UC22(["Find matches for new posts (FR-12)"])
        UC23(["Expire unanswered claims (FR-15)"])
        UC24(["Send match and alert emails / Telegram"])
    end

    visitor --- UC1
    visitor --- UC2
    visitor --- UC3
    visitor --- UC4
    visitor --- UC5
    visitor --- UC7

    finder --- UC6
    finder --- UC7

    user --- UC1
    user --- UC3
    user --- UC5
    user --- UC9
    user --- UC10
    user --- UC11
    user --- UC12
    user --- UC13
    user --- UC14
    user --- UC15

    staff --- UC16
    staff --- UC17
    staff --- UC18
    staff --- UC19
    staff --- UC20

    admin --- UC21
    admin -. "is a" .-> staff

    sys --- UC22
    sys --- UC23
    sys --- UC24

    UC9 -. "«include»" .-> UC8
    UC10 -. "«include»" .-> UC8
    UC8 -. "«include»" .-> UC7
    UC6 -. "«extend» finish later" .-> UC7
    UC12 -. "«include»" .-> UC11
    UC17 -. "«extend»" .-> UC16
```

## Actors

| Actor | Who |
|---|---|
| Visitor | Anyone on the site without signing in. |
| Guest finder | Someone who found a pet and sends a report with only an email; it shows "Not checked yet" until they sign in and pass the phone check. |
| Signed-in user | Signed in with Google and phone confirmed. Acts as owner (lost post) or finder (found report). |
| Staff | Role `staff`: moderation, landmarks, phone reveal. |
| Admin | Role `admin`: everything staff does, plus ban and unban. |
| Worker | Background jobs: matching, emails, Telegram, claim expiry. |
