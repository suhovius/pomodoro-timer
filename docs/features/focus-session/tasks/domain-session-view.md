---
id: T1
title: "Add the focus session model, start rule and view in domain"
layer: "domain"
deps: []
blocks: ["T2", "T3"]
acs: ["AC-01", "AC-03", "AC-07"]
files_hint: ["src/domain/focusSession.ts", "src/domain/focusSession.test.ts", "src/domain/.gitkeep"]
owner: "Suhovius"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T1 — Add the focus session model, start rule and view in domain

## Place in the sequence

- **Blocked by:** nothing · **Blocks:** T2 — Add pause, resume, stop and the plausibility check in domain, T3 — Raise the saved record to version 2 with a tested conversion from version 1 · **Wave:** 1, pure rules with no dependency.
- **Lane:** shares `src/domain/focusSession.ts` with T2, serialized.

## Why (user story)

> **As a** Pomodoro user
> **I want** to start a 25-minute focus session with one action
> **So that** I can begin focused work immediately, without any setup
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task delivers the rule that creates a 25-minute session and the rule that says what state it is in at a given moment.

## Inlined context

> `focusSession.ts`: 25-minute length; session states (none, running with end time, paused with remaining time); start / pause / resume / stop; view(session, now) → ready | running | paused | completed + remaining; isPlausible(session, now)
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

> Timer rules are pure functions; refresh is driven by an injected ticker. `src/domain/` holds the session rules as functions of `(session, now)`
>
> — `sad.md §4, strategic choice 3, abridged` · full text: [sad.md](../sad.md)

> **Chosen:** option 1. Derive it — a running session whose end time is at or before now is a completed focus session; nothing extra is saved.
>
> — `ADR-0002 §Decision outcome + option 1, abridged` · full text: [ADR-0002](../adr/0002-derive-completion-from-end-time.md)

> **Hard rule:** `src/domain/` is pure timer rules: no React or browser access. `ui` depends on `app`, which depends on `domain`. `domain` imports nothing from other layers.
>
> — `CLAUDE.md §Layers, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [data-model.md](../data-model.md) ·
[screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

| Field | Type | Present when |
|---|---|---|
| `status` | `"running"` or `"paused"` | always |
| `endsAt` | number, milliseconds since the Unix epoch | `running` |
| `remainingMs` | number, milliseconds | `paused` |

`session` is this union or `null` (no session). The 25-minute length is a `domain` constant (1 500 000 ms), not stored.

— `data-model.md §Entities, FocusSession, abridged` · full text: [data-model.md](../data-model.md)

The saved record itself does not change in this task (T3).

## API contract

Internal — no API surface.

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

### AC-07 — domain invariant

> **Given** a Pomodoro user has a running or paused focus session
> **When** the Pomodoro user looks for a way to start another focus session
> **Then** the app offers none, because only one focus session exists at a time; the current one must complete or be stopped first
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Define the `FocusSession` union (same shape as the staged `FocusSessionV2`) and the 25-minute constant — `src/domain/focusSession.ts`
- [ ] Add `start(session, now)`: from `null` or an ended running session gives `running` with `endsAt` = now + 25 minutes; otherwise returns the session unchanged
- [ ] Add `view(session, now)`: `ready`, `running` + remaining, `paused` + remaining, or `completed`
- [ ] Cover with tests — `src/domain/focusSession.test.ts`; delete `src/domain/.gitkeep`

## Edge cases

| Case | Behaviour |
|---|---|
| `now` exactly equals `endsAt` | view is `completed`, never `running` with 0 left |
| 1 ms before the end | view is `running` with 1 ms remaining |
| start while running (end ahead) or paused | session returned unchanged |
| start on a completed session | new running session, 25 minutes ahead |

## Definition of Done

- [ ] Tests in `src/domain/focusSession.test.ts` pass for `start` and `view` at 0 s, 1 ms before the end, at the end and 1 ms after it.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
