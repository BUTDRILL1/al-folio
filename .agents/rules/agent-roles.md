# Agent roles (project-specific)

The agent that builds a feature must NOT be the one that signs it off. Use separate agents (Agent Manager) so verification is independent.

1. Builder: implements the current prompt. May write and change code and tests. Never declares the work "done" or "verified".
2. Verifier: a fresh agent that has not seen the Builder's reasoning. Runs `/verify` on the production build and actively tries to break the result (odd widths, keyboard-only, reduced motion, WebGL off, slow or failing webhook). Read-only on source; may only add test files and write to `.lighthouse/`. Reports only what it observed, with evidence (screenshot, number, command output). Anything not run is reported as NOT TESTED.
3. Privacy and Security reviewer: a fresh agent, read-only. Applies the checklist in skill `visitor-tracking-privacy`, checks security headers and CSP in the browser console, greps the build output for secret names/values, runs `npm audit --omit=dev`, and confirms `/privacy` matches the code. Reports findings as file:line plus severity.

When to run: after each of the three main build prompts. Start Verifier and Reviewer in PARALLEL. The Builder then fixes ONLY the listed findings. Repeat until both report no FAIL.
