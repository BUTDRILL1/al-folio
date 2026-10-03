---
description: Generate tracked recruiter links (?r=) for one contact or a CSV
---

1. Single: `npx tsx scripts/make-link.ts "<Company>" "<Name>"` and show both the site link and the `/resume?r=` link.
2. Batch: `npx tsx scripts/make-link.ts --csv <in.csv> --out <out.csv>` (columns company,name; adds site_link, resume_link).
3. Validate every id against `^[a-z0-9][a-z0-9_-]{0,63}$`.
4. Keep CSV files out of git (names are personal data). Confirm they are ignored.
