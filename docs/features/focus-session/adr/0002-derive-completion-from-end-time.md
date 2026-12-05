---
status: Accepted
owner: "Suhovius"
reviewers: []
updated_at: "2026-12-05"
feature_size: "S"
ticket: ""
---

# 0002 — Derive completion from the end time instead of saving a completed state

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Suhovius, with the design agent during the Socratic walk

## Context

A focus session can end while the app is closed or the device sleeps (spec AC-09, roadmap decision D1), and nothing can be written at that moment. Completion therefore has to be recognisable from what was saved before. Breaks (roadmap step 3) and Today's count (step 4) both start from a completed focus session, so the rule chosen here is shared across features.

## Decision drivers

- A focus session whose end passed while the app was closed is a completed focus session (spec AC-09, roadmap decision D1).
- The completion stays on screen until a new focus session is started, including across reloads (spec AC-03, AC-09).
- The completion is shown within ≤ 1 s after the app becomes visible again (spec §6, AC-10).
- A failed write must not stop the timer (architecture-map `## Conventions`, error handling).

## Considered options

1. **Derive it** — a running session whose end time is at or before now is a completed focus session; nothing extra is saved.
2. **Save a completed state** — when the app first notices the end has passed, it rewrites the session to "completed at T".

## Decision outcome

**Chosen:** option 1. Option 2 still needs the derivation rule for the closed-app case, adds a write at a moment when it can fail, and gives the same fact two representations. With option 1 the saved running session, unchanged, already says "completed at its end time" until the Pomodoro user starts a new focus session or the next feature replaces it.

## Consequences

**Positive**

- One rule for every case: open, background tab, reload, or closed through the end.
- The exact completion moment (the end time) is available to Breaks and Today's count without a new field.
- No write happens at completion, so storage failures cannot affect it.

**Negative**

- Nothing in the saved record says whether a completion has already been handled. Today's count must add its own marker, such as the end time of the last counted session, so a completion is counted once (sad.md §11).

**Neutral**

- Adding an explicit completed state later is a version bump with a trivial conversion, because a past end time maps directly to "completed at that end time".

## Links

- Spec: [spec.md](../spec.md) US-03, US-06, AC-03, AC-09, AC-10
- SAD: [sad.md](../sad.md) §4, §6, §11
- Related ADR: [0001](0001-save-session-as-end-time-or-frozen-remaining.md)
