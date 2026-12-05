---
id: T14
title: "Keep keyboard focus when a tick removes the Stop button"
layer: "ui"
deps: ["T13"]
blocks: ["T15"]
acs: ["AC-03", "AC-12"]
files_hint: ["src/ui/FocusTimer.tsx", "src/ui/FocusTimer.test.tsx"]
owner: "Suhovius"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T14 — Keep keyboard focus when a tick removes the Stop button

## What to fix

Review finding F4 ([review-2026-12-05.md](../_review/review-2026-12-05.md)): with focus on Stop, a tick that shows the completion, or drops a session the clock made impossible, removes the button, so focus falls back to the page. When Stop is removed while focused, move focus to the first action button. Leave focus outside the timer alone.

## Acceptance criteria

### AC-03 — happy

> **Given** a Pomodoro user has a running focus session and the app is visible
> **When** its 25 minutes run out
> **Then** the app shows on screen that the focus session is completed, and offers to start a new focus session; the completion stays on screen until a new focus session is started
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-12 — error

> **Given** the app's saved session is missing, unreadable or impossible, such as a running session with more than 25 minutes left
> **When** the Pomodoro user opens the app
> **Then** the app opens in its ready state with the offer to start a focus session, and does not fail or show a broken timer
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

## Definition of Done

- [x] Tests in src/ui/FocusTimer.test.tsx pass for focused Stop removed by completion and by a dropped session, and for focus outside the timer left alone; npm test, npm run lint and npm run build are green.
