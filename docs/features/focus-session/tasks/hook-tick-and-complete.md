---
id: T7
title: "Refresh the view in useFocusSession on every tick and complete on time"
layer: "app"
deps: ["T5", "T6"]
blocks: ["T8"]
acs: ["AC-02", "AC-03", "AC-10"]
files_hint: ["src/app/useFocusSession.ts", "src/app/useFocusSession.test.ts"]
owner: "Suhovius"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T7 — Refresh the view in useFocusSession on every tick and complete on time

## Place in the sequence

- **Blocked by:** T5 — Add the Ticker interface and the browser ticker adapter, T6 — Create useFocusSession that restores the saved session on open · **Blocks:** T8 — Add start, pause, resume and stop actions that save to useFocusSession · **Wave:** 4, extends the hook from T6 with the ticker from T5.
- **Lane:** shares `src/app/useFocusSession.ts` with T6 and T8, serialized.

## Why (user story)

> **As a** Pomodoro user
> **I want** to see how much time is left in the running focus session
> **So that** I know how long I still have to focus
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task delivers the live countdown and the switch to completed (US-03).

## Inlined context

> `useFocusSession.ts`: loads once, drops implausible sessions, re-evaluates view on each tick, saves on each action; returns view + start/pause/resume/stop
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

> loop on every tick, about four times a second and when the page becomes visible
> Infra-->>Hook: tick
> Hook->>Rules: view of session at now
> Rules-->>Hook: running with remaining time, or completed once end time has passed
>
> — `sad.md §6, Critical flow 1 tick loop, abridged` · full text: [sad.md](../sad.md)

> All flows are synchronous. The tick in critical flow 1 is a local screen refresh that never writes
>
> — `sad.md §6, Flags, abridged` · full text: [sad.md](../sad.md)

> **Remaining-time accuracy while visible:** shown value within ≤ 1 s of the true remaining time.
> **Catch-up after returning or reopening:** correct remaining time, or the completion, shown ≤ 1 s after the app becomes visible (`app` tests with the fake clock moved forward).
>
> — `spec.md §6, accuracy and catch-up rows, abridged` · full text: [spec.md](../spec.md)

> **Hard rule:** Remaining time is derived from a saved end timestamp and an injected clock, never from counting ticks.
>
> — `CLAUDE.md §Conventions, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

A hook or DOM test starts the file with `// @vitest-environment jsdom` and calls `cleanup` after each test (`CLAUDE.md §Tests, abridged`).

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

### AC-03 — happy

> **Given** a Pomodoro user has a running focus session and the app is visible
> **When** its 25 minutes run out
> **Then** the app shows on screen that the focus session is completed, and offers to start a new focus session; the completion stays on screen until a new focus session is started
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-10 — cross-context

> **Given** a Pomodoro user has a running focus session and the app is in a background tab
> **When** the session's end passes and the Pomodoro user returns to the app's tab
> **Then** the app shows the focus session as completed within one second of returning
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Take the `Ticker` as an argument, subscribe on mount and unsubscribe on unmount — `src/app/useFocusSession.ts`
- [ ] On each tick re-read the clock and recompute the view; never call `save`
- [ ] Test with a fake clock and a fake ticker — `src/app/useFocusSession.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| fake clock jumps past the end, then one tick (return to a background tab) | completed |
| many ticks with the clock unchanged | remaining time unchanged |
| ticks while paused | remaining time unchanged |
| ticks after completion | stays completed |

## Definition of Done

- [ ] Tests in `src/app/useFocusSession.test.ts` pass for countdown, completion on a single late tick, unsubscribe on unmount and no `save` during ticks.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
