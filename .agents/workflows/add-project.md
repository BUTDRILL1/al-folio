---
description: Add or edit a project or experience entry safely
---

1. Ask me for: name, one-line pitch, 2-4 factual bullets, tech tags, optional repoUrl and demoUrl.
2. Edit ONLY `src/content/content.ts`. Use only facts I gave; invent nothing, no metrics I did not state.
3. Run the content schema unit test and `npm run verify`.
4. Open the production build in the browser agent and screenshot the new card at 390px and 1440px. Confirm no overflow.
5. Commit locally: `feat(content): add <name>`. Do not push.
