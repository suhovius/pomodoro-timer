---
id: T2
title: "Add pause, resume, stop and the plausibility check in domain"
layer: "domain"
deps: ["T1"]
blocks: ["T6"]
acs: ["AC-04", "AC-05", "AC-06", "AC-12"]
files_hint: ["src/domain/focusSession.ts", "src/domain/focusSession.test.ts"]
owner: "Suhovius"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T2 — Add pause, resume, stop and the plausibility check in domain

## Place in the sequence

- **Blocked by:** T1 — Add the focus session model, start rule and view in domain · **Blocks:** T6 — Create useFocusSession that restores the saved session on open · **Wave:** 2, extends the model from T1.
- **Lane:** shares `src/domain/focusSession.ts` with T1, serialized.

## Why (user story)

> **As a** Pomodoro user
> **I want** to pause a running focus session and resume it later
> **So that** a short interruption does not cost me the time I have already focused
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

This task delivers the pause and resume rules, plus the stop rule (US-05) and the check that rejects impossible saved sessions (US-06).

## Inlined context

> | Action | `session` before | `session` after |
> |---|---|---|
> | pause | `running` with `endsAt` ahead | `paused`, `remainingMs` = `endsAt` − now |
> | resume | `paused` | `running`, `endsAt` = now + `remainingMs` |
> | stop | `paused`, or `running` with `endsAt` ahead | `null` |
>
> — `data-model.md §State changes and writes, abridged` · full text: [data-model.md](../data-model.md)

> `domain` `isPlausible` checks the rules (running end time no more than 25 minutes ahead; paused remaining time above zero and at most 25 minutes)
>
> — `sad.md §8, Validation, abridged` · full text: [sad.md](../sad.md)

> Pause or stop arriving after the end time, but before the next tick, yields a completed focus session. This follows ADR-0002 and no acceptance criterion states it, so it needs a `domain` test.
>
> — `sad.md §6, Flags, abridged` · full text: [sad.md](../sad.md)

> **Pause accuracy:** a resumed session completes its frozen remaining time after resuming, ± 1 s. Measured by `domain` tests with a fake clock.
>
> — `spec.md §6, Pause accuracy, abridged` · full text: [spec.md](../spec.md)

> **Hard rule:** `src/domain/` is pure timer rules: no React or browser access. `ui` depends on `app`, which depends on `domain`. `domain` imports nothing from other layers.
>
> — `CLAUDE.md §Layers, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [data-model.md](../data-model.md) ·
[screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

| Field | Rule check (`isPlausible`) |
|---|---|
| `endsAt` | no more than 25 minutes after now; a past value is valid and means completed |
| `remainingMs` | above 0 and at most 25 minutes (1 500 000) |

— `data-model.md §Entities, FocusSession, abridged` · full text: [data-model.md](../data-model.md)

## API contract

Internal — no API surface.

## Acceptance criteria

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

## Checklist

- [ ] Add `pause`, `resume` and `stop` as pure functions of `(session, now)` — `src/domain/focusSession.ts`
- [ ] Return the session unchanged when an action does not apply to its state
- [ ] Add `isPlausible(session, now)`; `null` is plausible
- [ ] Cover with tests — `src/domain/focusSession.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| pause or stop after the end time | session unchanged, so view stays `completed` |
| resume of anything but a paused session | session unchanged |
| running, `endsAt` exactly 25 minutes ahead | plausible |
| running, `endsAt` more than 25 minutes ahead | implausible |
| paused with `remainingMs` of 0, negative or above 1 500 000 | implausible |

## Definition of Done

- [ ] Tests in `src/domain/focusSession.test.ts` pass for pause, resume, stop (including after the end time) and for every `isPlausible` boundary in Edge cases.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
