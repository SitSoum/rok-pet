# Rok Pet: class diagrams

The code is TypeScript with plain functions, not classes. These diagrams show the domain model
(the tables as classes, with the methods each one's service gives it) and the service layer
(one `*.service.ts` file = one class, its exported functions = methods).
Sources: `packages/db/src/schema.ts`, `packages/core/src/*/*.service.ts`, `packages/clients/src`.

## 1. Domain model

```mermaid
classDiagram
    direction LR

    class User {
        +String id
        +String name
        +String email
        +Role role
        +String phoneNumber
        +Boolean phoneNumberVerified
        +Boolean banned
        +String banReason
        +DateTime banExpires
        +Locale locale
        +signInWithGoogle()
        +confirmPhone(code)
    }

    class Post {
        +UUID id
        +PostKind kind
        +PostStatus status
        +String ownerId
        +String guestEmail
        -String finishToken
        +PetType petType
        +PetSex sex
        +String name
        +String breed
        +String[] colours
        +Boolean hasCollar
        +String publicMarks
        -String secretMark
        +PetNow petNow
        +Integer rewardUsd
        +Point point
        +String placeText
        +Boolean fromGpsCollar
        +DateTime seenAt
        +DateTime finishedAt
        +DateTime hiddenAt
        +String hiddenReason
        +DateTime closedAt
        +close(outcome)
        +hide(reason)
        +restore(reason)
    }

    class Photo {
        +UUID id
        +Integer position
        +Boolean isMain
        +String storageKey
    }

    class PhotoEmbedding {
        +Vector~1024~ embedding
        +String model
    }

    class Landmark {
        +UUID id
        +String nameEn
        +String nameKm
        +LandmarkKind kind
        +Point point
        +String osmId
    }

    class Match {
        +UUID id
        -Float score
        +Integer distanceM
        +MatchStatus status
        +DateTime emailedAt
        +DateTime telegramAt
        +DateTime seenAt
        +mark(status)
    }

    class Claim {
        +UUID id
        +String answerText
        +String answerPhotoKey
        +ClaimStatus status
        +DateTime expiresAt
        +DateTime answeredAt
        +answer(yes)
        +expire()
    }

    class SavedSearch {
        +UUID id
        +String email
        +Locale locale
        +Json filters
        +Vector~1024~ embedding
        +Point point
        +Float radiusKm
        +Boolean alertsOn
        -String stopToken
        +DateTime activeUntil
        +DateTime lastEmailedAt
        +stop()
    }

    class AbuseReport {
        +UUID id
        +ReportReason reason
        +String details
        +ReportStatus status
    }

    class AdminAction {
        +UUID id
        +String action
        +String targetType
        +String targetId
        +String reason
        +DateTime createdAt
    }

    class TelegramLink {
        +String phoneNumber
        +String chatId
        +DateTime linkedAt
    }

    class TelegramNudge {
        +UUID round
        +Integer reminders
        +DateTime lastSentAt
    }

    User "0..1" --> "*" Post : owns
    Post "1" *-- "1..3" Photo : has
    Photo "1" *-- "0..1" PhotoEmbedding : fingerprint
    Post "*" --> "0..1" Landmark : near
    Match "*" --> "1" Post : lostPost
    Match "*" --> "1" Post : foundPost
    Match "1" *-- "*" Claim : claimedThrough
    User "1" --> "*" Claim : makes
    User "0..1" --> "*" SavedSearch : saves
    AbuseReport "*" --> "1" Post : about
    User "0..1" --> "*" AbuseReport : files
    User "1" --> "*" AdminAction : staff does
    User "1" -- "0..1" TelegramNudge : reminded by
    User "0..1" .. "0..1" TelegramLink : same phone
```

## 2. Enumerations

```mermaid
classDiagram
    direction LR
    class Role {
        <<enumeration>>
        user
        staff
        admin
    }
    class PostKind {
        <<enumeration>>
        lost
        found
    }
    class PostStatus {
        <<enumeration>>
        live
        matched
        home
        closed
    }
    class PetType {
        <<enumeration>>
        dog
        cat
    }
    class PetSex {
        <<enumeration>>
        male
        female
        unknown
    }
    class PetNow {
        <<enumeration>>
        with_finder
        still_there
        vet_or_shelter
        ran_off
    }
    class MatchStatus {
        <<enumeration>>
        new
        checked
        not_mine
    }
    class ClaimStatus {
        <<enumeration>>
        waiting
        yes
        no
        expired
    }
    class ReportReason {
        <<enumeration>>
        asks_for_money
        fake_photo
        not_a_pet_post
        other
    }
    class ReportStatus {
        <<enumeration>>
        open
        dismissed
        acted
    }
    class LandmarkKind {
        <<enumeration>>
        market
        school
        pagoda
        hospital
        park
        other
    }
    class Locale {
        <<enumeration>>
        en
        km
    }
```

## 3. Service layer (`packages/core`) and clients

```mermaid
classDiagram
    direction TB

    class Viewer {
        <<type>>
        +String id
        +String name
        +String email
        +Role role
        +String phoneNumber
        +Boolean phoneVerified
        +Locale locale
        +isStaff() Boolean
    }

    class PostService {
        <<service>>
        +createLostPost(viewer, input) id
        +createFoundPost(viewer, input, guestLocale) id
        +claimGuestReport(viewer, token) id
        +finishMyReports(viewer)
        +getPostDetail(id, viewer) PostDetail
        +getMyPosts(viewer)
        +closePost(viewer, id, outcome)
        +searchPosts(filters)
        +mapPins(centre)
    }

    class PhotoService {
        <<service>>
        +savePhoto(file) key
        +preparePhoto(file) Buffer
        +sniffImage(bytes) ImageKind
    }

    class MatchService {
        <<service>>
        +embedPostPhotos(postId)
        +findMatchesFor(postId) count
        +listAlerts(viewer, tab) AlertItem[]
        +countNewAlerts(viewer) count
        +markMatch(viewer, matchId, status)
    }

    class TelegramAlertService {
        <<service>>
        +queueTelegramAlert(ownerId)
        +sendTelegramMatches(job)
        +markMatchesSeen(ownerId)
        +seenFromTelegram(chatId)
    }

    class ClaimService {
        <<service>>
        +createClaim(viewer, input) id
        +getClaimStart(viewer, q)
        +getClaimForOwner(viewer, id) OwnerClaimView
        +getClaimForFinder(viewer, id) FinderClaimView
        +answerClaim(viewer, id, yes)
        +expireClaims() count
    }

    class SavedSearchService {
        <<service>>
        +createSavedSearch(viewer, input, locale) id
        +listMySavedSearches(viewer)
        +setSavedSearchAlerts(viewer, id, alertsOn)
        +deleteSavedSearch(viewer, id)
        +stopAlertsByToken(token) Boolean
        +sendSavedSearchAlerts() count
    }

    class PhotoSearchService {
        <<service>>
        +searchByPhoto(file) PhotoSearch
        +closestPosts(vector, model) PhotoResult[]
    }

    class ReportService {
        <<service>>
        +reportPost(viewer, postId, input)
    }

    class AdminService {
        <<service>>
        +getOverview(viewer)
        +getReportQueue(viewer, status)
        +getAdminPosts(viewer, filters)
        +getAdminUsers(viewer, q, page)
        +getAdminClaims(viewer, status)
        +getAuditLog(viewer, page)
        +hidePost(viewer, id, reason)
        +restorePost(viewer, id, reason)
        +dismissReports(viewer, postId, reason)
        +banUser(viewer, id, reason)
        +unbanUser(viewer, id, reason)
        +showPhone(viewer, id) String
        +saveLandmarkAdmin(viewer, input, id)
    }

    class Queue {
        <<pg-boss>>
        +enqueue(name, data, opts)
    }

    class PhotoStorage {
        <<interface>>
        +put(key, bytes, contentType)
        +get(key) bytes
        +url(key) String
    }
    class LocalStorage
    class R2Storage
    class EmailClient {
        <<client>>
        +sendEmail(email)
    }
    class EmbedClient {
        <<client>>
        +embedImage(bytes) vector, model
    }
    class TelegramClient {
        <<client>>
        +sendTelegramMessage(chatId, text, buttons)
    }

    PhotoStorage <|.. LocalStorage
    PhotoStorage <|.. R2Storage

    PostService ..> Viewer
    ClaimService ..> Viewer
    AdminService ..> Viewer
    PostService ..> Queue : embed-photos
    MatchService ..> Queue : find-matches
    TelegramAlertService ..> Queue : telegram-matches
    PostService ..> PhotoService
    PhotoService ..> PhotoStorage
    MatchService ..> EmbedClient
    MatchService ..> TelegramAlertService
    PhotoSearchService ..> EmbedClient
    PhotoSearchService ..> PhotoService
    TelegramAlertService ..> TelegramClient
    ClaimService ..> EmailClient
    SavedSearchService ..> EmailClient
    ClaimService ..> PostService
```

## Notes

- `-` marks fields that never leave the server: `secretMark`, `finishToken`, `stopToken` and the raw match `score`.
- `*--` (composition) means the part is deleted with its owner: photos with their post, embeddings with their photo, claims with their match.
- Methods on the domain classes (such as `Post.close`, `Claim.answer`) are where those changes happen. In the code they are functions in the matching service, shown in diagram 3.
