---
id: T6
title: "Create useFocusSession that restores the saved session on open"
layer: "app"
deps: ["T2", "T3", "T4"]
blocks: ["T7"]
acs: ["AC-08", "AC-09", "AC-11", "AC-12", "AC-14"]
files_hint: ["src/app/useFocusSession.ts", "src/app/useFocusSession.test.ts"]
owner: "Suhovius"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T6 — Create useFocusSession that restores the saved session on open

## Place in the sequence

- **Blocked by:** T2 — Add pause, resume, stop and the plausibility check in domain, T3 — Raise the saved record to version 2 with a tested conversion from version 1, T4 — Add the Clock interface and the system clock adapter · **Blocks:** T7 — Refresh the view in useFocusSession on every tick and complete on time · **Wave:** 3, needs the rules, the version 2 record and the clock.
- **Lane:** shares `src/app/useFocusSession.ts` with T7 and T8, serialized.

## Why (user story)

> **As a** Pomodoro user
> **I want** my focus session to carry on correctly while the app is closed, in the background or reloaded
> **So that** closing the tab or putting the laptop to sleep does not lose or distort my session
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task delivers the restore on opening: the hook loads once and shows the right state for what was saved.

## Inlined context

> `useFocusSession.ts`: loads once, drops implausible sessions, re-evaluates view on each tick, saves on each action; returns view + start/pause/resume/stop
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

> Hook->>Infra: loads the saved record
> Infra-->>Hook: version 2 record, or version 1 converted, or defaults if missing or damaged
> Hook->>Rules: is the session plausible at now
> implausible: ready state · running and end time still ahead: running with remaining time reduced by the time closed · running and end time passed: completed · paused: paused with the same remaining time · no session: ready state
>
> — `sad.md §6, Critical flow 2 (reopening the app), abridged` · full text: [sad.md](../sad.md)

> Ticks, completion and opening the app write nothing.
>
> — `data-model.md §State changes and writes, verbatim` · full text: [data-model.md](../data-model.md)

> **Hard rule:** Remaining time is derived from a saved end timestamp and an injected clock, never from counting ticks.
>
> — `CLAUDE.md §Conventions, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

> `domain` and `app` tests use a fake clock, a fake ticker and fake storage; `ui` tests use Testing Library with jsdom
>
> — `sad.md §8, Testing, verbatim` · full text: [sad.md](../sad.md)

A hook or DOM test starts the file with `// @vitest-environment jsdom` and calls `cleanup` after each test (`CLAUDE.md §Tests, abridged`).

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [data-model.md](../data-model.md) ·
[screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

Reads `SavedState` version 2 `{ version, session }` through `StateStore.load()`; no schema change in this task.

— `data-model.md §Entities, SavedState, abridged` · full text: [data-model.md](../data-model.md)

## API contract

Internal — no API surface.

## Acceptance criteria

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

### AC-14 — authorization

> **Given** a Pomodoro user has a running or paused focus session in one browser
> **When** the app is opened in a different browser, browser profile or device
> **Then** that app shows no focus session and cannot control it, because a focus session belongs only to the browser it was started in and there are no accounts
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Create `useFocusSession` taking the `StateStore` and `Clock` as arguments — `src/app/useFocusSession.ts`
- [ ] Load once, replace an implausible session with `null` in memory, return `view(session, now)`
- [ ] Mount it over each saved case with a fake store and clock — `src/app/useFocusSession.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| implausible saved session | ready state; nothing written |
| missing or damaged record (store returns defaults) | ready state |
| another browser, so an empty store | ready state |
| running session whose end passed while closed | completed; nothing written |

## Definition of Done

- [ ] Tests in `src/app/useFocusSession.test.ts` pass for restoring running, ended, paused, empty and implausible records, with no `save` call.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
