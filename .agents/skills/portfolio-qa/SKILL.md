---
name: portfolio-qa
description: Verify the portfolio end to end (verify script, production build, e2e, multi-width browser walk, console, Lighthouse, bundle size) and report a pass/fail table. Use before claiming any task is done, after any UI, 3D or tracking change, or when asked to verify, QA or test everything.
---

# Portfolio QA

Run in order. Stop and fix on the first failure, then restart from step 1.

1. `npm run verify` (lint + typecheck + unit + build). Zero errors.
2. Serve the PRODUCTION build (`npm run build && npm run start`). Never judge perf or behaviour from `next dev`.
3. `npm run test:e2e` against that server.
4. Browser agent walk at 320, 390, 768, 1440, 2560 px. At each width capture a screenshot per 3D stage (PC, explode, net, flow, split) and per section. Check:
   - no horizontal scroll; text never unreadable over particles; no layout shift when the canvas loads
   - console has no errors or warnings; no failed network requests
   - Tab order reaches nav, Resume, Contact, project cards with a visible focus ring
5. Fallbacks: emulate `prefers-reduced-motion: reduce`, and launch with WebGL disabled. Both must show the static version with full content and no canvas.
6. Lighthouse on the production server (mobile and desktop), outputs under `.lighthouse/` (gitignored):
   `npx lighthouse http://localhost:3000 --preset=desktop --output=json --output-path=.lighthouse/desktop.json --chrome-flags="--headless=new"`
   and the same without `--preset` for mobile. Targets: Accessibility, Best Practices, SEO >= 90; Performance >= 90 desktop, >= 80 mobile. Report real numbers. If short, fix it or explain with data.
7. First-load JS from the build output (target < 200 KB gzip excluding the lazy 3D chunk). Report it.
8. Output a table: check, result (PASS/FAIL/NOT TESTED), evidence (screenshot or number). Add known limitations. Never write "should work".
