---
status: Accepted
owner: "Suhovius"
reviewers: []
updated_at: "2026-12-05"
feature_size: "S"
ticket: ""
---

# 0001 — Save a running session as its end time and a paused session as its frozen remaining time

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Suhovius, with the design agent during the Socratic walk

## Context

A focus session has to survive reloading and closing the app (spec AC-08, AC-11), so the saved record gains a session field and moves from version 1 to version 2 (sad.md §5). Breaks and Today's count will read the same field, and every later change to its shape costs a version bump plus a tested conversion function (project ADR-0003, architecture-map `## Conventions`). Pause and resume were added by the owner during specify (spec §1), so the shape must cover a paused session too.

## Decision drivers

- Remaining time is derived from a saved end timestamp and an injected clock, never from counting ticks (architecture-map `## Conventions`, timekeeping).
- Remaining-time accuracy within ≤ 1 s and pause accuracy of ± 1 s (spec §6).
- Impossible saved data, such as more than 25 minutes left, must be detectable and fall back to the ready state (spec AC-12).
- A failed write must not stop the timer (architecture-map `## Conventions`, error handling), so the record should change only on user actions.

## Considered options

1. **End time while running, frozen remaining time while paused** — the session field is empty, `running` with an end time, or `paused` with the milliseconds left.
2. **Start time plus a log of pause and resume timestamps** — remaining time is computed by replaying the log. Would need overriding the repo's timekeeping convention, which derives remaining time from a saved end timestamp.
3. **Start time plus total paused time** — remaining time is 25 minutes minus the unpaused time elapsed since the start, with a "paused since" field while paused. Would also need overriding the timekeeping convention.

## Decision outcome

**Chosen:** option 1. Fitting the repo's existing timekeeping convention decided it; options 2 and 3 would have needed an override of that convention for no benefit the first version uses. Option 1 is the convention applied directly: running remaining time is `end time − now`, a paused session needs no clock at all, and a plausibility check is one comparison against 25 minutes. The record changes only on start, pause, resume and stop, never on a tick.

## Consequences

**Positive**

- The smallest record and the simplest arithmetic; resuming is `end time = now + remaining`.
- Impossible data is easy to reject: a running session ending more than 25 minutes from now, or a paused one with no time left or more than 25 minutes left.
- Ticks never write, so a refused save only affects restoring after a reopen (spec AC-13).

**Negative**

- When a session started, and how long it was paused, are not kept. Statistics or a past-days history would need a new record version.
- Moving the device clock back far enough makes a running session look impossible, and it is discarded (accepted in spec §3).

**Neutral**

- Switching to option 2 or 3 later needs a version 3 record and a conversion that can only estimate the missing start time.

## Links

- Spec: [spec.md](../spec.md) US-04, US-06, AC-05, AC-08, AC-11, AC-12
- SAD: [sad.md](../sad.md) §4, §5
- Related ADR: [0002](0002-derive-completion-from-end-time.md); project [ADR-0003](../../../adr/0003-persist-state-in-localstorage.md)
