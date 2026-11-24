# BibleConnect

BibleConnect is a production-oriented, guest-first Bible reading web application built with Nuxt, Vue, and TypeScript. Reading Scripture, searching, exploring the timeline, using study plans, and taking quizzes never requires an account. An optional account securely syncs personal notes, saved verses, progress, plans, and quiz history.

## Included

- All 66 Protestant-canon books in order, with 1,189 chapters and more than 31,000 WEBP verses
- Fixed-panel reader with independent chapter/verse scrolling and direct verse links
- Full-Bible search and a 27-event interactive timeline
- 10 whole-Bible quizzes with 50 explained, Scripture-referenced questions
- Three five-day study plans, notes, saved verses, reading history, and progress
- Responsive dark/light themes using `#111217`, `#dfe5eb`, and `#ef233c`
- Optional server-side accounts with scrypt password hashing, HttpOnly sessions, rate limiting, and SQLite persistence

## Local development

Requires Node.js 22.5 or newer because the account server uses Node's built-in SQLite module.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. No default user or admin credentials exist; use the account page to create a real user account. Guest access remains available everywhere else.

## Verify and build

```bash
npm test
npm run build
npm run preview
```

`npm test` validates the Bible, timeline, study-plan, and quiz datasets, then runs TypeScript checks.

## Persistence and deployment

The database defaults to `.data/bibleconnect.sqlite`. Set `BIBLECONNECT_DB_PATH` to an absolute path on a persistent disk in production. Back up that file regularly. Do not deploy to an ephemeral/serverless filesystem unless you replace the SQLite layer with a managed database.

Deploy the generated Node server from `.output` behind HTTPS. The session cookie is automatically marked `Secure` in production. A suitable host must support Node's built-in `node:sqlite` module and persistent storage.

## Admin decision

BibleConnect does not currently need a custom admin dashboard. Bible, timeline, quiz, and plan content is reviewed through the repository, which is simpler and safer for a single-owner app. The database includes a non-public role field so a separate editorial workflow can be added later if multiple content editors or moderation features are introduced.
