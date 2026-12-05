---
id: T10
title: "Wire the store, clock and ticker through main.tsx and App to FocusTimer"
layer: "wiring"
deps: ["T3", "T4", "T5", "T9"]
blocks: ["T11"]
acs: ["AC-01", "AC-02"]
files_hint: ["src/main.tsx", "src/ui/App.tsx", "src/ui/App.test.tsx"]
owner: "Suhovius"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T10 — Wire the store, clock and ticker through main.tsx and App to FocusTimer

## Place in the sequence

- **Blocked by:** T3 — Raise the saved record to version 2 with a tested conversion from version 1, T4 — Add the Clock interface and the system clock adapter, T5 — Add the Ticker interface and the browser ticker adapter, T9 — Build the FocusTimer component for every SCR-01 state · **Blocks:** T11 — Add app-level tests for reopening, bad saved data and refused writes · **Wave:** 7, needs every adapter and the component.
- **Lane:** own lane.

## Why (user story)

> **As a** Pomodoro user
> **I want** to start a 25-minute focus session with one action
> **So that** I can begin focused work immediately, without any setup
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task delivers the running app: opening it offers the one action that starts a session.

## Inlined context

> `App.tsx`: renders FocusTimer with the hook's result (existing, extended)
> `main.tsx`: creates store, clock and ticker; passes them to App (existing, extended)
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

> The existing app shell with its "Pomodoro timer" heading stays in every state; `FocusTimer` renders below it.
>
> — `screens.md SCR-01, verbatim` · full text: [screens.md](../screens.md)

> **Response to start, pause, resume and stop:** screen shows the new state ≤ 100 ms after the action. **Screen refresh while running and visible:** ≥ 1 update per second (`ui` test with a fake clock).
>
> — `spec.md §6, response and refresh rows, abridged` · full text: [spec.md](../spec.md)

> **Hard rule:** `src/main.tsx` creates the browser adapters and passes them in.
>
> — `CLAUDE.md §Layers, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

A hook or DOM test starts the file with `// @vitest-environment jsdom` and calls `cleanup` after each test (`CLAUDE.md §Tests, abridged`).

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [data-model.md](../data-model.md) ·
[screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy

> **Given** a Pomodoro user has no running or paused focus session
> **When** the Pomodoro user starts a focus session
> **Then** the app shows a running focus session with 25:00 remaining, and offers to pause or stop it instead of starting another
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — happy

> **Given** a Pomodoro user has a running focus session and the app is visible
> **When** time passes
> **Then** the app shows the remaining time counting down in minutes and seconds, never more than one second away from the true remaining time
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Accept the store, clock and ticker as props, call `useFocusSession`, render `FocusTimer` — `src/ui/App.tsx`
- [ ] Create the local storage store (with a function returning `window.localStorage`), system clock and browser ticker — `src/main.tsx`
- [ ] Pass fakes in the existing boot test and add start and refresh tests — `src/ui/App.test.tsx`
- [ ] Check the app by hand with `npm run dev`

## Edge cases

| Case | Behaviour |
|---|---|
| click Start, no timer advance | running state with 25:00 shown at once |
| fake clock advances 1 s, one tick | shows 24:59 |
| reading `window.localStorage` throws | app still opens; the store adapter handles it |

## Definition of Done

- [ ] Tests in `src/ui/App.test.tsx` pass for boot, immediate running state after Start and refresh on a tick; `npm run build`, `npm test` and `npm run lint` are green.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
