# Visitor Tracking Audit: Duplicates, Download Tracking, Upgrades

Date: 2026-10-16
Scope: `src/proxy.ts`, `src/lib/track/*`, `src/app/resume/page.tsx`, `src/app/privacy/page.tsx`, Google Sheet output, Apps Script webhook.
Source of truth for rules: `.agents/skills/visitor-tracking-privacy/SKILL.md`.

## 1. Symptom

Every `/resume` visit in the sheet produces the same pattern:

`1x /resume` + `2x /` + `2-3x /resume.pdf`

One human action created up to 6 rows. Three headless-Chrome rows also appeared right after deployment.

## 2. Corrections to earlier assumptions

| Earlier claim | Actual |
|---|---|
| Detect prefetch via `next-router-prefetch` / `_rsc` inside `visitor.ts` | Next.js 16 strips `rsc`, `next-router-prefetch` from `request.headers` inside Proxy (`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md:474`). The supported way is `missing` / `has` rules in the matcher (same file, lines 665-671). |
| In-memory 5s cache dedups twin hits | Not reliable on Vercel: instances do not share memory. Time-window dedup must live in Apps Script (`CacheService`). |
| React hydration sends a second request | False. Hydration makes no server request. The extra `/` rows are `<Link>` prefetches. |

## 3. Root causes

| # | Cause | Location | Sheet rows |
|---|---|---|---|
| 1 | `<Link href="/">` on the resume page prefetches `/` (2 requests in Next 16). Each is logged as a visit. | `src/app/resume/page.tsx:371`, `src/proxy.ts:26` | 10-11, 28-29, 37-38, 45-46, 49-50 |
| 2 | `.pdf` not excluded: PDF.js background loads of `/resume.pdf` (2-3 per view) are logged. | `src/proxy.ts:26` | 9-15, 30-31, 39-41, 51-52 |
| 3 | Prefetch check uses exact equality; Chrome sends `prefetch;prerender`. | `src/lib/track/visitor.ts:32` | n/a |
| 4 | Vercel post-deploy screenshot bot (`Chrome Headless` / empty UA) passes the bot filter. | `src/lib/track/visitor.ts:36` | 3-5 |
| 5 | Non-existent paths (e.g. `/verify-test`) and scanners (`/wp-admin`) are logged. | `src/proxy.ts:26` | 19 |

## 4. Other findings

| # | Finding | Location |
|---|---|---|
| 6 | Downloads are not distinguishable from the viewer loading the PDF; button links straight to `/resume.pdf`. | `src/app/resume/page.tsx:454`, `:579` |
| 7 | Apps Script returns HTTP 200 with `{"ok":false}` on failure; code only checks `response.ok`, so rejected writes go unnoticed. | `src/lib/track/visitor.ts:97` |
| 8 | Privacy page lists `userAgent` and `bot`; code sends `browser`, `os`, `device` and no `bot` field. Violates skill rule 8. | `src/app/privacy/page.tsx:22-23` vs `visitor.ts:68-80` |
| 9 | Required tracking tests (skill rule 9) do not exist. | `tests/unit/` |
| 10 | Desktop visitors always get `device: unknown`. | `src/lib/track/visitor.ts:76` |
| 11 | Own host (`al-folio-kohl.vercel.app`) stored as referrer, hiding real sources. | `src/lib/track/visitor.ts:54-62` |
| 12 | 90-day retention trigger in Apps Script not verified, but the privacy page promises it. | Apps Script |

## 5. Fix tiers

### Tier 1: deduplication and download endpoint (IMPLEMENTED 2026-10-16)

- Matcher: only `/`, `/resume`, `/privacy`, `/resume/download`, each with `missing` rules for `next-router-prefetch` and `purpose: prefetch`. This removes causes 1, 2 and 5 at the edge.
- `visitor.ts`: defence-in-depth path allowlist, `includes('prefetch')` check, `headless` and empty-UA bot filtering.
- New `GET /resume/download`: tracked once by the proxy, then streams `/resume.pdf` as an attachment (falls back to a redirect). Both Download buttons use it and keep the `?r=` recruiter id.
- Privacy page wording updated to mention resume downloads.
- Unit tests for the new filters.

### Tier 2: data quality (not done)

Desktop device label, drop own-host referrer, read webhook JSON reply and log `ok:false`, optional `event` column.

### Tier 3: compliance (partly done)

Privacy page field list must match the real payload (`browser`, `os`, `device`, no `bot`). Remaining tracking tests from skill rule 9 (hashing, DNT/GPC, no `Set-Cookie`, slow webhook).

### Tier 4: Apps Script (manual paste)

```javascript
// Inside doPost(e), after the secret check, before appendRow:
const cache = CacheService.getScriptCache();
const key = 'v:' + data.visitor_id + '|' + data.path;
if (cache.get(key)) {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, deduped: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
cache.put(key, '1', 10); // seconds

// Daily retention (run once, then add a daily time-driven trigger):
function purgeOldRows() {
  const RETENTION_DAYS = 90;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Visitors');
  const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const values = sheet.getDataRange().getValues();
  for (let i = values.length - 1; i >= 1; i--) {
    if (new Date(values[i][0]).getTime() < cutoff) sheet.deleteRow(i + 1);
  }
}
```

Adjust the sheet name if it is not `Visitors`.

## 6. Further ideas

- Recruiter links on the homepage (`/?r=...`) already tracked; add a pivot tab for per-recruiter views and downloads.
- Daily summary tab: unique visitors/day, downloads, top countries and referrers.
- Instant alert when a recruiter-tagged visitor downloads (adds a processor: update the privacy page first).
- In-page click tracking needs a client beacon: new mechanism, needs explicit approval.
