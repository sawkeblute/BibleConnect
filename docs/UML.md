# BibleConnect UML diagrams

These diagrams describe the current Nuxt application. Open this file on GitHub or in a Markdown preview that supports Mermaid to see the rendered diagrams. The Mermaid source remains editable in this file.

## 1. Use cases

Guests can read and learn without an account. Signing in adds sync across devices. Guest activity is imported into an account only when the reader explicitly chooses that option during sign-in.

```mermaid
flowchart LR
  guest[Guest reader]
  member[Signed-in reader]
  gemini[Gemini API]

  subgraph app[BibleConnect]
    read([Read 66 Bible books in WEBP, BSB, or ASV])
    search([Search Scripture in WEBP])
    timeline([Explore Bible timeline])
    quiz([Generate and take a book quiz])
    plan([Schedule readings and study])
    save([Save verses and notes])
    progress([View reading and quiz progress])
    account([Create an account or sign in])
    sync([Sync personal data across devices])
    import([Choose to import guest progress])
    profile([Manage name and password])
  end

  guest --> read & search & timeline & quiz & plan & save & progress & account
  member --> read & search & timeline & quiz & plan & save & progress & sync & profile
  account -. optional .-> import
  import --> sync
  quiz --> gemini
```

## 2. Domain and persistence class diagram

`PersonalData` is stored locally for a guest. A signed-in reader has a separate local copy and a JSON payload in SQLite. `SavedVerse.translation` is optional so existing WEBP saves remain readable.

```mermaid
classDiagram
  class BibleBookMeta {
    +String id
    +String name
    +Number chapters
    +Testament testament
  }
  class BibleBookData {
    +String bookId
    +String book
    +Object chapters
  }
  class BibleVerse {
    +String number
    +String text
  }
  class BibleHeading {
    +String text
  }
  class TimelineEra {
    +String id
    +String name
    +String period
    +String scope
    +String summary
  }
  class TimelineEvent {
    +String era
    +String date
    +String title
    +String summary
    +String ref
    +String book
    +Number chapter
  }
  class QuizQuestion {
    +String question
    +String[] answers
    +Number correct
    +String explanation
    +String reference
  }
  class BibleQuiz {
    +String id
    +String title
    +QuizQuestion[] questions
  }
  class AccountUser {
    +String id
    +String email
    +String name
    +String role
  }
  class Session {
    +String id
    +String user_id
    +String token_hash
    +String expires_at
  }
  class PersonalData {
    +SavedVerse[] savedVerses
    +ReaderNote[] notes
    +QuizAttempt[] quizAttempts
    +ReadingActivity[] readingActivity
    +ScheduledReading[] scheduledReadings
    +Object planProgress
  }
  class SavedVerse {
    +String key
    +String bookId
    +Number chapter
    +String verse
    +String text
    +String translation
  }
  class ReaderNote {
    +String id
    +String text
    +String reference
  }
  class QuizAttempt {
    +String id
    +String quizId
    +Number score
    +Number total
  }
  class ReadingActivity {
    +String id
    +String bookId
    +Number chapter
    +String readAt
  }
  class ScheduledReading {
    +String id
    +String bookId
    +Number chapter
    +String date
    +String completedAt
  }

  BibleBookMeta "1" --> "1" BibleBookData : identifies
  BibleBookData "1" *-- "many" BibleVerse : chapters contain
  BibleBookData "1" *-- "many" BibleHeading : chapters contain
  TimelineEra "1" o-- "many" TimelineEvent : groups
  BibleQuiz "1" *-- "5" QuizQuestion : contains
  AccountUser "1" --> "many" Session : has
  AccountUser "1" --> "0..1" PersonalData : syncs
  PersonalData "1" *-- "many" SavedVerse
  PersonalData "1" *-- "many" ReaderNote
  PersonalData "1" *-- "many" QuizAttempt
  PersonalData "1" *-- "many" ReadingActivity
  PersonalData "1" *-- "many" ScheduledReading
```

## 3. Reader and personal-data flow

A book is loaded only when opened. The selected version chooses its own book file. Reading, saved verses, and progress use separate guest or account data.

```mermaid
sequenceDiagram
  actor Reader
  participant UI as Read page
  participant Files as Bundled Bible JSON
  participant Local as Browser storage
  participant API as User-data API
  participant DB as SQLite

  Reader->>UI: Choose version, book, and chapter
  UI->>Files: GET /data/{version}/{bookId}.json
  Files-->>UI: Book chapters and verses
  UI-->>Reader: Show selected chapter
  Reader->>UI: Save verse or continue reading
  alt Guest
    UI->>Local: Save to guest data key
  else Signed in
    UI->>Local: Save to account-specific key
    UI->>API: PUT /api/user-data
    API->>DB: Update user_data payload for session user
  end
```

## 4. AI quiz generation

The API uses bundled WEBP passages to ground the questions. It checks the book, rate limits requests, validates the returned question structure and references, and caches generated quizzes. A completed attempt is recorded in personal data.

```mermaid
sequenceDiagram
  actor Reader
  participant Quiz as Quiz page
  participant API as POST /api/quiz/generate
  participant WEBP as WEBP book JSON
  participant Gemini as Gemini API
  participant Data as Personal data

  Reader->>Quiz: Select book and difficulty
  Quiz->>API: Request five questions
  API->>API: Rate limit and validate input
  API->>WEBP: Read chapters from selected book
  WEBP-->>API: Scripture passages
  API->>API: Check generated-quiz cache
  alt Cache miss
    API->>Gemini: Send selected passages and instructions
    Gemini-->>API: Candidate questions
    API->>API: Validate answers, explanations, references
  end
  API-->>Quiz: Five-question quiz
  Quiz-->>Reader: Show questions and feedback
  Reader->>Quiz: Finish quiz
  Quiz->>Data: Record score and date
```

## 5. Component and deployment view

```mermaid
flowchart TB
  Browser[Browser: Nuxt Vue UI]
  subgraph Client[Client]
    Pages[Home / Reader / Timeline / Discover / Quiz / Study / Notes / Progress / Account / Profile]
    Auth[useAuth]
    Personal[usePersonalData]
    Theme[useTheme]
  end
  subgraph Server[Nuxt server routes]
    AuthAPI[Authentication and profile API]
    DataAPI[User-data API]
    QuizAPI[Quiz-generation API]
  end
  subgraph Storage[Storage and services]
    Bible[Bundled WEBP / BSB / ASV JSON]
    Content[Timeline and learning data]
    Local[Browser localStorage]
    SQLite[SQLite: users / sessions / user_data]
    Gemini[Gemini API]
  end
  Browser --> Pages
  Pages --> Auth & Personal & Theme
  Pages --> Bible & Content
  Personal --> Local & DataAPI
  Auth --> AuthAPI
  Pages --> QuizAPI
  AuthAPI --> SQLite
  DataAPI --> SQLite
  QuizAPI --> Bible & Gemini
```

## 6. Entity relationship diagram

These are the three tables in the account database. A user can have multiple sign-in sessions and up to one personal-data record. Deleting a user also deletes their sessions and personal data. The `payload` column stores saved verses, notes, reading activity, study plans, and quiz attempts as JSON; those items are not separate database tables. Guest data stays in browser storage.

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : has
  USERS ||--o| USER_DATA : stores

  USERS {
    string id PK
    string email UK
    string name
    string password_hash
    string role
    string created_at
  }

  SESSIONS {
    string id PK
    string user_id FK
    string token_hash UK
    string expires_at
    string created_at
  }

  USER_DATA {
    string user_id PK, FK
    string payload
    string updated_at
  }
```

**Scope note:** The database has a `role` field, but the app currently has no admin dashboard. Discover search and AI quizzes use WEBP; the reader supports WEBP, BSB, and ASV.
