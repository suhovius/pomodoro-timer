---
id: T3
title: "Raise the saved record to version 2 with a tested conversion from version 1"
layer: "migration"
deps: ["T1"]
blocks: ["T6", "T10"]
acs: ["AC-12", "AC-13"]
files_hint: ["docs/features/focus-session/migrations/01_upgrade_saved_record.up.ts", "docs/features/focus-session/migrations/01_upgrade_saved_record.down.ts", "src/app/stateStore.ts", "src/infra/"]
owner: "Suhovius"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T3 — Raise the saved record to version 2 with a tested conversion from version 1

## Place in the sequence

- **Blocked by:** T1 — Add the focus session model, start rule and view in domain · **Blocks:** T6 — Create useFocusSession that restores the saved session on open, T10 — Wire the store, clock and ticker through main.tsx and App to FocusTimer · **Wave:** 2, needs the session type from T1; can run beside T2.
- **Lane:** migration lane (serialized by `implement`); changes `SavedState` together with its only implementer.

## Why (user story)

> **As a** Pomodoro user
> **I want** my focus session to carry on correctly while the app is closed, in the background or reloaded
> **So that** closing the tab or putting the laptop to sleep does not lose or distort my session
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task delivers the saved shape that holds a session between visits.

## Inlined context

> These files are not part of the app yet. `implement` moves the forward conversion into `src/infra/` with its tests, raises `STATE_VERSION` to 2, and extends the shape check in localStorageStore.ts. The backward conversion stays here as the rollback reference: the app has no path that runs it
>
> — `data-model.md §Conversions (staged), abridged` · full text: [data-model.md](../data-model.md)

> | Stored value | Result |
> |---|---|
> | nothing, unreadable, not JSON, not an object, or an unknown version | default record |
> | version 1 | converted to version 2 with `session: null` |
> | version 2 with a missing or wrongly shaped `session` | default record |
> | version 2 with a well-shaped session | returned as is; `app` then drops it if `isPlausible` fails (AC-12) |
>
> A refused write is ignored and the session continues in memory (AC-13).
>
> — `data-model.md §Reading a saved record, verbatim` · full text: [data-model.md](../data-model.md)

> **Hard rule:** Only `src/infra/` touches `localStorage`. Missing, unreadable or damaged saved data falls back to defaults. A failed write does not stop the timer.
>
> — `CLAUDE.md §Conventions, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [data-model.md](../data-model.md) ·
[screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

| Field | Type | Constraints | Change |
|---|---|---|---|
| `version` | number | required, exactly `2` | altered (was `1`) |
| `session` | object or `null` | required; default `null` | added |
| `session.status` | `"running"` or `"paused"` | one of the two values | added |
| `session.endsAt` | number | finite, when `running` | added |
| `session.remainingMs` | number | finite, when `paused` | added |

Storage key: `pomodoro-timer:state`. Staged pair: `docs/features/focus-session/migrations/01_upgrade_saved_record.up.ts` / `.down.ts`.

— `data-model.md §Entities, SavedState + FocusSession, abridged` · full text: [data-model.md](../data-model.md)

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-12 — error

> **Given** the app's saved session is missing, unreadable or impossible, such as a running session with more than 25 minutes left
> **When** the Pomodoro user opens the app
> **Then** the app opens in its ready state with the offer to start a focus session, and does not fail or show a broken timer
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

### AC-13 — error

> **Given** the browser refuses to let the app save its data
> **When** the Pomodoro user starts, pauses, resumes or stops a focus session
> **Then** the focus session still behaves as described in the open app and completes on time, and the app shows no warning; only restoring it after the app is reopened is lost
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Set `STATE_VERSION` to 2, add `session: FocusSession | null` to `SavedState` and `defaultState()` — `src/app/stateStore.ts`
- [ ] Promote the forward conversion into `src/infra/`; do not promote the down file
- [ ] Extend `load()` to convert version 1 and to check the version 2 shape — `src/infra/localStorageStore.ts`
- [ ] Add the fixture cases and update the two version 1 expectations — `src/infra/localStorageStore.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| version 1 record | loads as `{ "version": 2, "session": null }` |
| `session` missing, or not an object or `null` | default record |
| unknown `status`, or missing, non-numeric or non-finite time field | default record |
| well-shaped but implausible session | returned as is; dropping it belongs to T6 |
| `setItem` throws | swallowed, nothing thrown |

## Definition of Done

- [ ] Tests in `src/infra/localStorageStore.test.ts` pass for the 1 → 2 conversion, round-trips of default, running and paused records, every shape fallback and a throwing write; `npm run build` is green.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
