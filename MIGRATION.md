# BibleConnect production migration

The migration from the original HTML/CSS/JavaScript prototype to the Nuxt production application is complete. The application now runs directly from the repository root.

## Migration sequence

1. **Foundation — complete**
   - Nuxt, Vue, and TypeScript structure
   - Responsive application shell
   - Shared dark/light color system using `#111217`, `#dfe5eb`, and `#ef233c`
   - Public, guest-first home page and application routes
2. **Bible reader — complete**
   - Move all 66 books into a typed data layer
   - Fixed book/chapter navigation with independently scrolling verses
   - Previous/next chapter controls and translation-ready architecture
3. **Timeline and discovery — complete**
   - Interactive biblical timeline
   - Full event stories, Scripture references, filters, and search
4. **Learning tools — complete**
   - Quizzes, explanations, study plans, notes, and progress states
5. **Real accounts and persistence — complete**
   - Optional sign-in for syncing personal data
   - Secure server-side authentication and database storage
   - Remove all hard-coded demo passwords
6. **Administration — intentionally deferred**
   - A custom admin area is not required because current Bible, timeline, quiz, and plan content is maintained in version-controlled data files
   - The database retains a private role field for a future editorial workflow, but no admin login is exposed
7. **Production readiness — complete**
   - Accessibility, automated tests, security review, performance, deployment, and monitoring

## Access model

- Reading Scripture, browsing the timeline, searching, and taking quizzes are public.
- An account is optional and is used for synced notes, bookmarks, reading progress, study-plan progress, and quiz history.
- Admin access is separate from user access and is never exposed through demo credentials in browser code.
