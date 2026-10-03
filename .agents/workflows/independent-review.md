---
description: Run independent Verifier and Privacy/Security reviewer agents in parallel, then fix only their findings
---

1. Make sure all work is committed locally.
2. In the Agent Manager, start two NEW agents in parallel, each with a clean context:
   - Verifier: follow role "Verifier" in `rules/agent-roles.md` and run the `portfolio-qa` skill.
   - Reviewer: follow role "Privacy and Security reviewer" in `rules/agent-roles.md`.
3. Each produces a findings table (item, PASS/FAIL/NOT TESTED, evidence).
4. The Builder fixes only the FAIL items, then steps 2-3 repeat.
5. Stop when both tables have no FAIL. Show me the final tables.
