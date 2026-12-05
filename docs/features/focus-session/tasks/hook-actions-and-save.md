---
id: T8
title: "Add start, pause, resume and stop actions that save to useFocusSession"
layer: "app"
deps: ["T7"]
blocks: ["T9"]
acs: ["AC-01", "AC-04", "AC-05", "AC-06", "AC-07", "AC-13"]
files_hint: ["src/app/useFocusSession.ts", "src/app/useFocusSession.test.ts"]
owner: "Suhovius"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T8 — Add start, pause, resume and stop actions that save to useFocusSession

## Place in the sequence

- **Blocked by:** T7 — Refresh the view in useFocusSession on every tick and complete on time · **Blocks:** T9 — Build the FocusTimer component for every SCR-01 state · **Wave:** 5, completes the hook.
- **Lane:** shares `src/app/useFocusSession.ts` with T6 and T7, serialized.

## Why (user story)

> **As a** Pomodoro user
> **I want** to stop a running or paused focus session
> **So that** I can abandon a session I no longer want, without it counting as completed
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

This task delivers stop, together with start (US-01) and pause and resume (US-04), as hook actions.

## Inlined context

> Pause, resume and stop follow flow 1's action path: the hook applies the rule (`pause` stores the remaining time, `resume` stores `now + remaining` as the end time, `stop` clears the session) and saves once.
>
> — `sad.md §6, after Critical flow 2, abridged` · full text: [sad.md](../sad.md)

> pause or stop when the end time has already passed: completed focus session, offer to start a new focus session
>
> — `sad.md §6, «Pause and resume» and «Stop» else branches, abridged` · full text: [sad.md](../sad.md)

> The action updates React state synchronously before saving
>
> — `sad.md §10, QG-3 How verify, abridged` · full text: [sad.md](../sad.md)

> The record changes only on the Pomodoro user's actions, never on a tick, so a refused write cannot disturb a running session.
>
> — `sad.md §4, strategic choice 1, abridged` · full text: [sad.md](../sad.md)

> **Hard rule:** A failed write does not stop the timer.
>
> — `CLAUDE.md §Conventions, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

A hook or DOM test starts the file with `// @vitest-environment jsdom` and calls `cleanup` after each test (`CLAUDE.md §Tests, abridged`).

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [data-model.md](../data-model.md) ·
[screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

Replaces the whole `SavedState` through `StateStore.save()` once per action; no schema change in this task.

— `data-model.md §Entities, SavedState access patterns, abridged` · full text: [data-model.md](../data-model.md)

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy

> **Given** a Pomodoro user has no running or paused focus session
> **When** the Pomodoro user starts a focus session
> **Then** the app shows a running focus session with 25:00 remaining, and offers to pause or stop it instead of starting another
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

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

### AC-07 — domain invariant

> **Given** a Pomodoro user has a running or paused focus session
> **When** the Pomodoro user looks for a way to start another focus session
> **Then** the app offers none, because only one focus session exists at a time; the current one must complete or be stopped first
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-13 — error

> **Given** the browser refuses to let the app save its data
> **When** the Pomodoro user starts, pauses, resumes or stops a focus session
> **Then** the focus session still behaves as described in the open app and completes on time, and the app shows no warning; only restoring it after the app is reopened is lost
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Add the four actions: read the clock, apply the `domain` rule, update state, save once — `src/app/useFocusSession.ts`
- [ ] Skip the save when the rule leaves the session unchanged
- [ ] Test each action with a fake store, including one that discards every write — `src/app/useFocusSession.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| pause or stop after the end but before the next tick | view becomes completed; nothing saved |
| start while running or paused | ignored; nothing saved |
| start from completed | new running session, saved |
| writes are refused | all four actions behave the same in memory; no warning |

## Definition of Done

- [ ] Tests in `src/app/useFocusSession.test.ts` pass for all four actions, their saved records, the late pause and stop, and a store that keeps nothing.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
