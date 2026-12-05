---
id: T4
title: "Add the Clock interface and the system clock adapter"
layer: "infra"
deps: []
blocks: ["T6", "T10"]
acs: ["AC-02"]
files_hint: ["src/app/clock.ts", "src/infra/systemClock.ts", "src/infra/systemClock.test.ts"]
owner: "Suhovius"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T4 — Add the Clock interface and the system clock adapter

## Place in the sequence

- **Blocked by:** nothing · **Blocks:** T6 — Create useFocusSession that restores the saved session on open, T10 — Wire the store, clock and ticker through main.tsx and App to FocusTimer · **Wave:** 1, no dependency.
- **Lane:** own lane.

## Why (user story)

> **As a** Pomodoro user
> **I want** to see how much time is left in the running focus session
> **So that** I know how long I still have to focus
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task delivers the source of current time that the remaining time is worked out from.

## Inlined context

> `clock.ts`: Clock interface: now()
> `systemClock.ts`: Clock from the device time
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

> **Hard rule:** A new browser capability gets an interface in `src/app/` and an adapter in `src/infra/`.
>
> — `CLAUDE.md §Conventions, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

> **Hard rule:** Remaining time is derived from a saved end timestamp and an injected clock, never from counting ticks.
>
> — `CLAUDE.md §Conventions, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [data-model.md](../data-model.md) ·
[screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-02 — happy

> **Given** a Pomodoro user has a running focus session and the app is visible
> **When** time passes
> **Then** the app shows the remaining time counting down in minutes and seconds, never more than one second away from the true remaining time
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Declare `Clock` with `now()` returning milliseconds since the Unix epoch — `src/app/clock.ts`
- [ ] Implement it from the device time — `src/infra/systemClock.ts`
- [ ] Test it against faked system time — `src/infra/systemClock.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| device clock is changed | `now()` follows it; no guard (spec §3 non-goal) |

## Definition of Done

- [ ] Test in `src/infra/systemClock.test.ts` shows `now()` returns the faked system time in milliseconds and follows it when it moves.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
