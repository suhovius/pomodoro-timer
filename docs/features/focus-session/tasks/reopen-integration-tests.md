---
id: T11
title: "Add app-level tests for reopening, bad saved data and refused writes"
layer: "tests"
deps: ["T10"]
blocks: ["T12"]
acs: ["AC-03", "AC-04", "AC-05", "AC-06", "AC-08", "AC-09", "AC-10", "AC-11", "AC-12", "AC-13", "AC-14"]
files_hint: ["src/ui/App.reopen.test.tsx"]
owner: "Suhovius"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T11 — Add app-level tests for reopening, bad saved data and refused writes

## Place in the sequence

- **Blocked by:** T10 — Wire the store, clock and ticker through main.tsx and App to FocusTimer · **Blocks:** nothing · **Wave:** 8, exercises the wired app.
- **Lane:** own lane.

## Why (user story)

> **As a** Pomodoro user
> **I want** my focus session to carry on correctly while the app is closed, in the background or reloaded
> **So that** closing the tab or putting the laptop to sleep does not lose or distort my session
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task proves the story end to end: unmount, move the fake clock, mount again over the same storage.

## Inlined context

> **QG-2. Durability of the session.** When: the app is reopened with a running, paused, completed, missing, version-1, damaged or implausible saved record, or the browser refuses writes. Then: running and paused sessions are restored in 100 % of reopenings where the browser allows saving; damaged or implausible data opens the ready state; a refused write leaves the session running in the open app.
>
> — `sad.md §10, QG-2, abridged` · full text: [sad.md](../sad.md)

> **Acceptance criteria covered by passing automated tests** — baseline: 0 of 14, target: 14 of 14 when `review` runs.
>
> — `spec.md §7, first metric, verbatim` · full text: [spec.md](../spec.md)

> `domain` and `app` tests use a fake clock, a fake ticker and fake storage; `ui` tests use Testing Library with jsdom
>
> — `sad.md §8, Testing, verbatim` · full text: [sad.md](../sad.md)

A hook or DOM test starts the file with `// @vitest-environment jsdom` and calls `cleanup` after each test (`CLAUDE.md §Tests, abridged`).

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [data-model.md](../data-model.md) ·
[screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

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

### AC-08 — cross-context

> **Given** a Pomodoro user has a running focus session
> **When** the Pomodoro user closes or reloads the app and reopens it before the session's end
> **Then** the app shows the focus session still running, with the remaining time reduced by the time that passed while the app was closed
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-09 — cross-context

> **Given** a Pomodoro user has a running focus session
> **When** the Pomodoro user closes the app, or the device sleeps, and the app is next opened after the session's end
> **Then** the app shows the focus session as completed; the completion stays on screen until a new focus session is started
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-10 — cross-context

> **Given** a Pomodoro user has a running focus session and the app is in a background tab
> **When** the session's end passes and the Pomodoro user returns to the app's tab
> **Then** the app shows the focus session as completed within one second of returning
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — cross-context

> **Given** a Pomodoro user has a paused focus session
> **When** the Pomodoro user closes the app and reopens it later
> **Then** the app shows the focus session still paused, with the same remaining time as when it was paused
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

### AC-12 — error

> **Given** the app's saved session is missing, unreadable or impossible, such as a running session with more than 25 minutes left
> **When** the Pomodoro user opens the app
> **Then** the app opens in its ready state with the offer to start a focus session, and does not fail or show a broken timer
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

### AC-13 — error

> **Given** the browser refuses to let the app save its data
> **When** the Pomodoro user starts, pauses, resumes or stops a focus session
> **Then** the focus session still behaves as described in the open app and completes on time, and the app shows no warning; only restoring it after the app is reopened is lost
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

### AC-14 — authorization

> **Given** a Pomodoro user has a running or paused focus session in one browser
> **When** the app is opened in a different browser, browser profile or device
> **Then** that app shows no focus session and cannot control it, because a focus session belongs only to the browser it was started in and there are no accounts
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Render `App` with the real local storage store over an in-memory key-value fake, plus a fake clock and ticker — `src/ui/App.reopen.test.tsx`
- [ ] Cover each Edge cases row below
- [ ] Confirm each of AC-01 to AC-14 has at least one passing test; add any missing one here

## Edge cases

| Case | Behaviour |
|---|---|
| reopen while running, before the end | running with reduced time |
| reopen after the end | completed, and still completed on a further reopen |
| reopen while paused | paused with the same time |
| damaged, version 1 or implausible record | ready state |
| every write throws | start, pause, resume, stop and completion work; no warning |
| second, separate storage | ready state |

## Definition of Done

- [ ] Tests in `src/ui/App.reopen.test.tsx` pass for every Edge cases row, and `npm test` shows AC-01 to AC-14 each covered.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
