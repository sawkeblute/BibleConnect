# BibleConnect

BibleConnect is a production-oriented, guest-first Bible reading web application built with Nuxt, Vue, and TypeScript. Reading Scripture, searching, exploring the timeline, using study plans, and taking quizzes never requires an account. An optional account securely syncs personal notes, saved verses, progress, plans, and quiz history. Guest activity stays separate unless the reader chooses to import it when signing in.

## Included

- All 66 Protestant-canon books in order and 1,189 chapters in three bundled public-domain translations: WEBP, BSB, and ASV
- Fixed-panel reader with an accessible version dropdown, independent chapter/verse scrolling, and direct verse links
- Full-Bible search and a 27-event interactive timeline
- Gemini-powered book quizzes grounded only in the bundled WEBP passages
- Personal reading schedules, notes, version-aware saved verses, quiz history, and reading progress
- Responsive dark/light themes using `#111217`, `#dfe5eb`, and `#ef233c`
- Optional server-side accounts with scrypt password hashing, HttpOnly sessions, rate limiting, and SQLite persistence

## Architecture diagrams

See [Mermaid UML diagrams](docs/UML.md) for use cases, domain classes, reader flow, quiz generation, and component architecture. GitHub renders the diagrams from this Markdown file.

## Bible translations

The reader includes WEBP (World English Bible, Protestant edition), BSB (Berean Standard Bible), and ASV (American Standard Version). The version dropdown keeps the current book and chapter; the choice is remembered on the device. Saved verses retain their version. Discover search and AI quiz generation currently use WEBP. Each translation is stored in 66 book files and fetched as needed. See [translation sources and import instructions](public/data/TRANSLATIONS.md).

## Local development

Requires Node.js 22.5 or newer because the account server uses Node's built-in SQLite module.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. No default user or admin credentials exist; use the account page to create a real user account. Guest access remains available everywhere else.

### Optional Gemini quiz generation

Create a free Gemini API key in Google AI Studio, copy `.env.example` to `.env`, and add the key:

```bash
GEMINI_API_KEY=your_private_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

The key is read only by Nuxt server routes and must never be committed. Without it, quiz generation is unavailable. Generated questions are grounded in selected chapters from the bundled WEBP text, structurally validated, rate-limited, and cached to conserve free-tier usage.

## Verify and build

```bash
npm test
npm run build
npm run preview
```

`npm test` validates all three complete Bible datasets and the timeline, then runs TypeScript checks. `npm run build` verifies the production bundle. The diagrams are documentation, not executable code.

## Persistence and deployment

The database defaults to `.data/bibleconnect.sqlite`. Set `BIBLECONNECT_DB_PATH` to an absolute path on a persistent disk in production. Back up that file regularly. Do not deploy to an ephemeral/serverless filesystem unless you replace the SQLite layer with a managed database.

Deploy the generated Node server and `.output/public` assets behind HTTPS. The session cookie is automatically marked `Secure` in production. A suitable host must support Node's built-in `node:sqlite` module and persistent storage.

## Admin decision

BibleConnect does not currently need a custom admin dashboard. Bible, timeline, quiz, and plan content is reviewed through the repository, which is simpler and safer for a single-owner app. The database includes a non-public role field so a separate editorial workflow can be added later if multiple content editors or moderation features are introduced.
