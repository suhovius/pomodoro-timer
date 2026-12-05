---
id: T15
title: "Bring the design documents up to date with the review fixes"
layer: "docs"
deps: ["T14"]
blocks: []
acs: ["AC-01", "AC-03", "AC-04", "AC-05", "AC-06", "AC-12"]
files_hint: ["docs/features/focus-session/sad.md", "docs/features/focus-session/data-model.md", "docs/features/focus-session/spec.md", "docs/features/focus-session/screens.md"]
owner: "Suhovius"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T15 — Bring the design documents up to date with the review fixes

## What to fix

Review finding F5 ([review-2026-12-05.md](../_review/review-2026-12-05.md)): the documents describe the validity check as happening only on open and a tick as never changing the session. Documents only, so there is no failing test to write first.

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

### AC-12 — error

> **Given** the app's saved session is missing, unreadable or impossible, such as a running session with more than 25 minutes left
> **When** the Pomodoro user opens the app
> **Then** the app opens in its ready state with the offer to start a focus session, and does not fail or show a broken timer
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

## Definition of Done

- [x] sad.md §6, §10 and §12, data-model.md, the spec Test plan and screens.md describe the check on a tick and before an action, the new write of no session, the T12 to T14 test cases and the focus and status-region rules; no code change.
