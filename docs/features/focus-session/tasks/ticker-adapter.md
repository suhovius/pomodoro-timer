---
id: T5
title: "Add the Ticker interface and the browser ticker adapter"
layer: "infra"
deps: []
blocks: ["T7", "T10"]
acs: ["AC-02", "AC-10"]
files_hint: ["src/app/ticker.ts", "src/infra/browserTicker.ts", "src/infra/browserTicker.test.ts"]
owner: "Suhovius"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T5 — Add the Ticker interface and the browser ticker adapter

## Place in the sequence

- **Blocked by:** nothing · **Blocks:** T7 — Refresh the view in useFocusSession on every tick and complete on time, T10 — Wire the store, clock and ticker through main.tsx and App to FocusTimer · **Wave:** 1, no dependency.
- **Lane:** own lane.

## Why (user story)

> **As a** Pomodoro user
> **I want** the screen to show clearly when my focus session has completed
> **So that** I know I can stop focusing
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task delivers the signal that refreshes the screen, including at once when the user returns to the tab.

## Inlined context

> `ticker.ts`: Ticker interface: subscribe(onTick) → unsubscribe
> `browserTicker.ts`: Ticker from a 250 ms interval plus the page-visibility event
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

> `Ticker` fires every 250 ms and immediately on the page becoming visible; a tick only re-reads the clock and re-renders, it never writes
>
> — `sad.md §8, Screen refresh, verbatim` · full text: [sad.md](../sad.md)

> Background tabs throttle timers, so the screen can be stale while hidden. Mitigation: remaining time is derived from the end time, and the ticker fires on the page becoming visible (AC-10)
>
> — `sad.md §11, background tabs risk, abridged` · full text: [sad.md](../sad.md)

> **Hard rule:** A new browser capability gets an interface in `src/app/` and an adapter in `src/infra/`.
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

### AC-10 — cross-context

> **Given** a Pomodoro user has a running focus session and the app is in a background tab
> **When** the session's end passes and the Pomodoro user returns to the app's tab
> **Then** the app shows the focus session as completed within one second of returning
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Declare `Ticker` with `subscribe(onTick)` returning an unsubscribe function — `src/app/ticker.ts`
- [ ] Implement it with a 250 ms interval and a `visibilitychange` listener — `src/infra/browserTicker.ts`
- [ ] Test with fake timers in jsdom — `src/infra/browserTicker.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| page becomes hidden | the visibility event fires no extra tick |
| unsubscribe | interval cleared and listener removed; no later ticks |
| subscribe, unsubscribe, subscribe again (React StrictMode) | exactly one active interval and listener |

## Definition of Done

- [ ] Tests in `src/infra/browserTicker.test.ts` pass for the 250 ms cadence, the tick on becoming visible and a clean unsubscribe.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
