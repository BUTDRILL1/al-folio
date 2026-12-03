# Portfolio project rules (project-specific)

Never overwrite or delete an existing `AGENTS.md`/`CLAUDE.md` (Next.js 16.3+ auto-generates them). Add project rules here instead.

1. Never guess framework APIs. Read the INSTALLED versions first (package.json, `node_modules/next/dist/docs/`, official docs). Next.js 16 differs from 14/15 (middleware is `proxy.ts`, async request APIs).
2. TypeScript strict. No `any`; no `@ts-ignore` without a one-line reason.
3. No invented content. All copy lives in `src/content/content.ts`. Missing fact = omit it, or read an env var and hide the UI when empty. Contact details (including phone) live in src/content/content.ts.
4. No secrets in the repo. `.env.local` is gitignored; `.env.example` lists every variable. Secrets are never `NEXT_PUBLIC_*`.
5. Tracking must never block, alter, or break a response, and must set no cookies or storage. See skill `visitor-tracking-privacy`.
6. 3D must degrade gracefully (reduced motion, no WebGL, context loss, mobile). See skill `r3f-scroll-story`.
7. Done = `npm run verify` passes + browser verification + pass/fail table. See skill `portfolio-qa`. Never claim a pass you did not observe; say plainly what you could not test.
8. Ask before: deploying, pushing, adding heavy dependencies, changing scope. Commit locally with conventional commits. Never push.
9. Recruiter names/emails are personal data: never commit them (CSV inputs/outputs stay untracked).
