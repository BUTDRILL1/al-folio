---
name: visitor-tracking-privacy
description: Guardrails for the portfolio visitor tracking, the tracked /resume route, the Sheets webhook and the privacy page. Use whenever touching proxy.ts, src/lib/track, the resume route, apps-script, env vars for tracking, analytics, or /privacy.
---

# Visitor tracking and privacy invariants

Check every one of these after ANY change in this area.

1. Non-blocking: tracking runs after the response (`after()` or `waitUntil`, verify the supported API in the installed Next.js), 2s abort timeout, errors swallowed with one concise log line. It never delays, alters, redirects or fails a response.
2. No cookies, no localStorage/sessionStorage, no fingerprinting. Responses carry no `Set-Cookie`. If something needs storage or a new third party, STOP and tell the user first.
3. Skip entirely on `DNT: 1`, `Sec-GPC: 1`, prefetch requests, `/_next`, static assets, `/api`, HEAD/OPTIONS, and bots (unless `TRACK_BOTS=true`, then flag `bot: true`). Disabled when env is missing, and in dev unless `TRACK_IN_DEV=true`.
4. Recruiter id `r`: lowercase, regex `^[a-z0-9][a-z0-9_-]{0,63}$`, otherwise dropped. Never reflected unescaped in HTML.
5. IP handling: client IP = first `x-forwarded-for` entry (fallback `x-real-ip`), never `request.ip`. Store only `ipHash` = HMAC-SHA256(ip, TRACK_SALT) truncated. Raw `ip` only when `STORE_RAW_IP=true` (default false). `visitor` hash includes the UTC date so it rotates daily. Referrer stored as hostname only. Geo from `x-vercel-ip-*` headers, URL-decoded.
6. Secrets (`TRACK_WEBHOOK_SECRET`, `TRACK_SALT`, Telegram token) are server-only. After each build grep `.next/static` for their names and values.
7. Retention: the webhook purges rows older than `RETENTION_DAYS` (default 90) via a daily Apps Script trigger.
8. The `/privacy` page must match the code exactly. Procedure: list every field in the event schema, every processor (Vercel, Google Sheets/Apps Script, Telegram if enabled, Vercel Analytics if enabled), the retention value, and the cookie statement; confirm each is stated on the page, and nothing on the page is untrue. Fix code or page, and tell the user about any mismatch. Page carries the comment "DRAFT, not legal advice. Review before relying on it."
9. Tests that must exist and pass: sanitizer, bot filter, hashing, payload without raw ip, DNT/GPC skip, non-blocking with a slow mock webhook, no break on webhook failure, no `Set-Cookie`, empty storage after navigation.
