# Rok Pet: user journeys

How each person feels at each step, from 1 (bad) to 5 (good).
The low points are where the design has to help most.

## 1. Sophea, owner of a lost dog

```mermaid
journey
    title Owner: from "my dog is gone" to "she is home"
    section Panic
      Notices the dog is missing: 1: Owner
      Searches the street and asks neighbours: 2: Owner
      Hears about Rok Pet in a Facebook group: 3: Owner
    section Post
      Signs in with Google: 4: Owner
      Gets the phone code from Telegram: 3: Owner
      Adds 3 photos and the main one: 4: Owner
      Describes her and adds a secret mark: 4: Owner
      Pins the place near a market: 4: Owner
      Sees "Your post is live" in under 3 minutes: 5: Owner
      Downloads and prints the poster: 4: Owner
    section Wait
      Waits for news: 2: Owner
      Telegram says "a dog like yours was found": 4: Owner
      Opens Alerts and compares photos: 4: Owner
      Marks a wrong one "Not mine": 3: Owner
    section Claim
      Answers the secret-mark question: 4: Owner
      Waits for the finder to answer: 2: Owner
      Finder says yes, phone number shown: 5: Owner, Finder
    section Reunion
      Calls the finder and meets: 5: Owner, Finder
      Marks the post "Home": 5: Owner
```

## 2. Dara, finder of a stray cat

```mermaid
journey
    title Finder: from "whose cat is this?" to handing it back
    section Find
      Sees a scared cat with a collar: 3: Finder
      Opens Rok Pet on the phone: 4: Finder
    section Report
      Takes photos and says the cat is with him: 4: Finder
      Picks the place on the map: 4: Finder
      Sends with only an email, no sign-in: 5: Finder
      Sees "Not checked yet" on the report: 3: Finder
      Opens the finish link and signs in: 3: Finder
      Confirms phone through Telegram: 3: Finder
    section Claim
      Gets "someone says this is their cat": 4: Finder
      Reads the owner's answer and photo: 4: Finder
      Taps "Yes, it's theirs": 5: Finder
    section Hand back
      Sees the owner's phone number: 5: Finder, Owner
      Hands the cat back: 5: Finder, Owner
```

## 3. Visitor who wants to help

```mermaid
journey
    title Visitor: watching for lost pets nearby
    section Browse
      Opens the map without signing in: 5: Visitor
      Filters dogs, brown, this week, 2 km: 4: Visitor
      Searches with a photo of a dog on the street: 4: Visitor
    section Alerts
      Saves the search with an email: 4: Visitor
      Gets hourly emails of new posts: 3: Visitor
      Stops alerts from the email link: 5: Visitor
    section Safety
      Sees a post asking for money: 1: Visitor
      Reports it as "asks for money": 4: Visitor
```

## 4. Staff member

```mermaid
journey
    title Staff: keeping the site safe
    section Queue
      Opens the admin dashboard: 4: Staff
      Reads the open reports queue: 3: Staff
      Opens a reported post: 3: Staff
    section Decide
      Hides a scam post with a reason: 4: Staff
      Dismisses a false report: 4: Staff
      Taps "Show" to see a phone, logged: 3: Staff
    section Upkeep
      Adds a missing pagoda as a landmark: 4: Staff
      Checks the action log: 4: Staff, Admin
      Admin bans a repeat scammer: 4: Admin
```
