# Epic — focus-session

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Data model:** [data-model.md](../data-model.md) · **Screens:** [screens.md](../screens.md) · **API:** none (no server) · **ADRs:** [adr/](../adr/)

## Goal

A Pomodoro user can run a 25-minute focus session from start to completion, with pause, resume and stop, without any setup. The remaining time is correct after a background tab, a reload or a closed app, and a completed session is told apart from a stopped one (spec §2).

## Scope

- **In:** `src/domain/`, `src/app/`, `src/infra/`, `src/ui/` and `src/main.tsx`; saved record version 2.
- **Out:** breaks and the daily count, sound or notifications, custom focus length, live sync between tabs, guarding against device clock changes (spec §3).

## Task map

```mermaid
flowchart LR
    T1["T1 domain: start + view"]
    T2["T2 domain: pause, resume, stop, isPlausible"]
    T3["T3 migration: record v2 + 1to2 conversion"]
    T4["T4 infra: Clock + systemClock"]
    T5["T5 infra: Ticker + browserTicker"]
    T6["T6 app: load, plausibility, restored view"]
    T7["T7 app: tick refresh + completion"]
    T8["T8 app: actions + saving"]
    T9["T9 ui: FocusTimer, SCR-01 states"]
    T10["T10 wiring: composition in main + App"]
    T11["T11 tests: reopen + failure integration tests"]
    T1 --> T2
    T1 --> T3
    T2 --> T6
    T3 --> T6
    T4 --> T6
    T5 --> T7
    T6 --> T7
    T7 --> T8
    T8 --> T9
    T3 --> T10
    T4 --> T10
    T5 --> T10
    T9 --> T10
    T10 --> T11
    T12["T12 app: reject impossible session while open"]
    T13["T13 ui: keyboard focus + status"]
    T11 --> T12
    T12 --> T13
    T14["T14 ui: focus when Stop is removed"]
    T13 --> T14
    T15["T15 docs: sync with the fixes"]
    T14 --> T15
```

Parallel starts: T1, T4 and T5. After T1, T2 and T3 can run side by side.

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Add the focus session model, start rule and view in domain](domain-session-view.md) | domain | — | start + view |
| T2 | [Add pause, resume, stop and the plausibility check in domain](domain-session-controls.md) | domain | T1 | pause, resume, stop, isPlausible |
| T3 | [Raise the saved record to version 2 with a tested conversion from version 1](saved-record-v2.md) | migration | T1 | record v2 + 1→2 conversion |
| T4 | [Add the Clock interface and the system clock adapter](clock-adapter.md) | infra | — | Clock + systemClock |
| T5 | [Add the Ticker interface and the browser ticker adapter](ticker-adapter.md) | infra | — | Ticker + browserTicker |
| T6 | [Create useFocusSession that restores the saved session on open](hook-restore-session.md) | app | T2, T3, T4 | load, plausibility, restored view |
| T7 | [Refresh the view in useFocusSession on every tick and complete on time](hook-tick-and-complete.md) | app | T5, T6 | tick refresh + completion |
| T8 | [Add start, pause, resume and stop actions that save to useFocusSession](hook-actions-and-save.md) | app | T7 | actions + saving |
| T9 | [Build the FocusTimer component for every SCR-01 state](focus-timer-component.md) | ui | T8 | FocusTimer, SCR-01 states |
| T10 | [Wire the store, clock and ticker through main.tsx and App to FocusTimer](wire-app.md) | wiring | T3, T4, T5, T9 | composition in main + App |
| T11 | [Add app-level tests for reopening, bad saved data and refused writes](reopen-integration-tests.md) | tests | T10 | reopen + failure integration tests |
| T12 | [Reject a session made impossible by the clock while the app is open](clock-moved-back.md) | app | T11 | review follow-up |
| T13 | [Keep keyboard focus after actions and announce state changes](keyboard-focus-and-status.md) | ui | T12 | review follow-up |
| T14 | [Keep keyboard focus when a tick removes the Stop button](stop-removed-by-tick.md) | ui | T13 | review follow-up |
| T15 | [Bring the design documents up to date with the review fixes](sync-documents-with-fixes.md) | docs | T14 | review follow-up |

## Risks / Hard rules

- `domain` imports nothing from other layers; only `src/infra/` touches `localStorage` (CLAUDE.md).
- Remaining time comes from the saved end time and an injected clock, never from counting ticks.
- Ticks, completion and opening the app write nothing; a refused write never stops the timer.
- Remaining time within 1 s of the true value; a new state within 100 ms of an action (spec §6).
- Stay on TypeScript 6.0.x; no component kit, state library or data-fetching library.

## Manual checks left for `ship`

No task covers these (spec §6, §7): the 25-minute stopwatch run, the background-tab catch-up, the 100 ms response in the browser's performance panel, and the three reopen scenarios.
