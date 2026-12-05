---
id: T13
title: "Keep keyboard focus after actions and announce state changes"
layer: "ui"
deps: ["T12"]
blocks: ["T14"]
acs: ["AC-01", "AC-03", "AC-04", "AC-05", "AC-06"]
files_hint: ["src/ui/FocusTimer.tsx", "src/ui/FocusTimer.module.css", "src/ui/FocusTimer.test.tsx"]
owner: "Suhovius"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T13 — Keep keyboard focus after actions and announce state changes

## What to fix

Review finding F1 ([review-2026-12-05.md](../_review/review-2026-12-05.md)): the pressed button is removed, so focus falls back to the page, and no state change is announced. After an action, focus is on the first action button of the new state. The state label sits in a `role="status"` region; the time does not.

## Acceptance criteria

### AC-01 — happy

> **Given** a Pomodoro user has no running or paused focus session
> **When** the Pomodoro user starts a focus session
> **Then** the app shows a running focus session with 25:00 remaining, and offers to pause or stop it instead of starting another
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-03 — happy

> **Given** a Pomodoro user has a running focus session and the app is visible
> **When** its 25 minutes run out
> **Then** the app shows on screen that the focus session is completed, and offers to start a new focus session; the completion stays on screen until a new focus session is started
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-04 — happy

> **Given** a Pomodoro user has a running focus session
> **When** the Pomodoro user pauses it
> **Then** the app shows the focus session as paused, the remaining time stops changing, and the app offers to resume or stop it
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05 — happy

> **Given** a Pomodoro user has a paused focus session with some remaining time
> **When** the Pomodoro user resumes it
> **Then** the remaining time counts down again from the value it had when paused, and the focus session completes that much time after resuming
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-06 — happy

> **Given** a Pomodoro user has a running or paused focus session
> **When** the Pomodoro user stops it
> **Then** the app returns to its ready state immediately, without asking for confirmation, with the offer to start a focus session, shows no completion, and the stopped focus session is not a completed focus session
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

## Definition of Done

- [x] Tests in src/ui/FocusTimer.test.tsx pass for focus after every action and for the status region; npm test, npm run lint and npm run build are green.
