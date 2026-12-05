# Tracker — focus-session

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | [Add the focus session model, start rule and view in domain](domain-session-view.md) | domain | Suhovius | S | — | done | COMMIT |
| T2 | [Add pause, resume, stop and the plausibility check in domain](domain-session-controls.md) | domain | Suhovius | S | T1 | done | COMMIT |
| T3 | [Raise the saved record to version 2 with a tested conversion from version 1](saved-record-v2.md) | migration | Suhovius | S | T1 | done | COMMIT |
| T4 | [Add the Clock interface and the system clock adapter](clock-adapter.md) | infra | Suhovius | S | — | done | COMMIT |
| T5 | [Add the Ticker interface and the browser ticker adapter](ticker-adapter.md) | infra | Suhovius | S | — | done | COMMIT |
| T6 | [Create useFocusSession that restores the saved session on open](hook-restore-session.md) | app | Suhovius | M | T2, T3, T4 | done | COMMIT |
| T7 | [Refresh the view in useFocusSession on every tick and complete on time](hook-tick-and-complete.md) | app | Suhovius | S | T5, T6 | done | COMMIT |
| T8 | [Add start, pause, resume and stop actions that save to useFocusSession](hook-actions-and-save.md) | app | Suhovius | M | T7 | done | COMMIT |
| T9 | [Build the FocusTimer component for every SCR-01 state](focus-timer-component.md) | ui | Suhovius | M | T8 | done | COMMIT |
| T10 | [Wire the store, clock and ticker through main.tsx and App to FocusTimer](wire-app.md) | wiring | Suhovius | S | T3, T4, T5, T9 | done | COMMIT |
| T11 | [Add app-level tests for reopening, bad saved data and refused writes](reopen-integration-tests.md) | tests | Suhovius | S | T10 | done | COMMIT |
| T12 | [Reject a session made impossible by the clock while the app is open](clock-moved-back.md) | app | Suhovius | S | T11 | done | COMMIT |
| T13 | [Keep keyboard focus after actions and announce state changes](keyboard-focus-and-status.md) | ui | Suhovius | S | T12 | done | COMMIT |
| T14 | [Keep keyboard focus when a tick removes the Stop button](stop-removed-by-tick.md) | ui | Suhovius | S | T13 | done | COMMIT |
| T15 | [Bring the design documents up to date with the review fixes](sync-documents-with-fixes.md) | docs | Suhovius | S | T14 | done | COMMIT |

**Total:** 15 tasks, ~5 person-days plus four review follow-ups (T12 to T15).
