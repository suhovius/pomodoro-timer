---
id: T12
title: "Reject a session made impossible by the clock while the app is open"
layer: "app"
deps: ["T11"]
blocks: ["T13"]
acs: ["AC-12"]
files_hint: ["src/app/useFocusSession.ts", "src/app/useFocusSession.test.ts"]
owner: "Suhovius"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T12 — Reject a session made impossible by the clock while the app is open

## What to fix

Review finding F2 ([review-2026-12-05.md](../_review/review-2026-12-05.md)): `isPlausible` runs only on open. Treat a session that fails it as no session on a tick and before an action, as on open. A tick saves nothing. Accepted consequence: any backward move that leaves more than 25 minutes returns the app to ready at once.

## Acceptance criteria

### AC-12 — error

> **Given** the app's saved session is missing, unreadable or impossible, such as a running session with more than 25 minutes left
> **When** the Pomodoro user opens the app
> **Then** the app opens in its ready state with the offer to start a focus session, and does not fail or show a broken timer
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

## Definition of Done

- [x] Tests in src/app/useFocusSession.test.ts pass for the clock moved back before a tick and before each action; npm test, npm run lint and npm run build are green.
