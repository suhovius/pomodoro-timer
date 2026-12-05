---
status: Draft
owner: "Suhovius"
reviewers: []
updated_at: "2026-12-05"
feature_size: "S"
---

# Data model — focus-session

> **Inputs:** [spec.md](spec.md) §5, [sad.md](sad.md) §5, §6, §8, [ADR-0001](adr/0001-save-session-as-end-time-or-frozen-remaining.md), [ADR-0002](adr/0002-derive-completion-from-end-time.md), project [ADR-0003](../../adr/0003-persist-state-in-localstorage.md), [architecture-map.md](../../architecture-map.md) `## Conventions`.
>
> **Store:** there is no database. The only persisted data is one JSON record in the browser's `localStorage`, under the key `pomodoro-timer:state`. This feature moves it from version 1 to version 2.

## ER diagram

```mermaid
erDiagram
    SAVED_RECORD ||--o| FOCUS_SESSION : holds
    SAVED_RECORD {
        number version
        object session
    }
    FOCUS_SESSION {
        string status
        number endsAt
        number remainingMs
    }
```

`FOCUS_SESSION` is nested inside the record as the value of `session`. It is not a separate collection.

## Entities

There is one aggregate: the saved record is the root and owns the focus session. Neither has an ID (architecture-map `## Conventions`), there are no foreign keys, and there are no audit columns. Every write replaces the whole record.

### `SavedState` (saved record, version 2)

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `version` | number | required, exactly `2` | Version 1 holds only this field |
| `session` | object or `null` | required | `null` means no session (ready state) |

**Aggregate root:** root.
**Access patterns:** read whole record by its storage key when the app opens; replace whole record on start, pause, resume and stop.
**Default:** `{ "version": 2, "session": null }`.

### `FocusSession` (value of `session`)

A union selected by `status`. Each variant carries only its own time field.

| Field | Type | Present when | Shape check (`infra`) | Rule check (`domain` `isPlausible`) |
|---|---|---|---|---|
| `status` | `"running"` or `"paused"` | always | one of the two values | — |
| `endsAt` | number, milliseconds since the Unix epoch | `running` | finite number | no more than 25 minutes after now; a past value is valid and means completed |
| `remainingMs` | number, milliseconds | `paused` | finite number | above 0 and at most 25 minutes (1 500 000) |

**Aggregate root:** owned by `SavedState`.
**Not stored:** a completed status (derived from `endsAt`, ADR-0002), the start time and paused durations (ADR-0001), the 25-minute length (a `domain` constant).

Examples:

```json
{ "version": 2, "session": null }
{ "version": 2, "session": { "status": "running", "endsAt": 1796465100000 } }
{ "version": 2, "session": { "status": "paused", "remainingMs": 754000 } }
```

### State changes and writes

| Action | `session` before | `session` after |
|---|---|---|
| start | `null`, `running` with a past `endsAt`, or an implausible `running` session | `running`, `endsAt` = now + 25 minutes |
| pause | `running` with `endsAt` ahead | `paused`, `remainingMs` = `endsAt` − now |
| resume | `paused` | `running`, `endsAt` = now + `remainingMs` |
| stop | `paused`, or `running` with `endsAt` ahead | `null` |
| pause or stop | implausible: `running` with `endsAt` more than 25 minutes ahead, after the clock was moved back | `null` |

Ticks, completion and opening the app write nothing. A tick or opening the app can drop an implausible session from the screen, but it stays saved until the next write (spec §3).

## Reading a saved record

| Stored value | Result |
|---|---|
| nothing, unreadable, not JSON, not an object, or an unknown version | default record |
| version 1 | converted to version 2 with `session: null` |
| version 2 with a missing or wrongly shaped `session` | default record |
| version 2 with a well-shaped session | returned as is; `app` then drops it if `isPlausible` fails (AC-12), and repeats that check on every tick and before every action |

A refused write is ignored and the session continues in memory (AC-13).

## Indexes

None. The store is a single key, and every read and write in [sad.md](sad.md) §6 addresses the whole record.

| Index | Columns | Query it serves |
|---|---|---|
| — | — | — |

## Conversions (staged)

| File | Direction | Effect |
|---|---|---|
| [01_upgrade_saved_record.up.ts](migrations/01_upgrade_saved_record.up.ts) | 1 → 2 | adds `session: null` |
| [01_upgrade_saved_record.down.ts](migrations/01_upgrade_saved_record.down.ts) | 2 → 1 | drops `session`; any saved session is lost |

These files are not part of the app yet. `implement` moves the forward conversion into `src/infra/` with its tests, raises `STATE_VERSION` to 2, and extends the shape check in [localStorageStore.ts](../../../src/infra/localStorageStore.ts). The backward conversion stays here as the rollback reference: the app has no path that runs it, and a version 1 build that finds a version 2 record already falls back to defaults.

## Test fixtures

No seed data. Tests build records inline and pass them through the fake storage already used in [localStorageStore.test.ts](../../../src/infra/localStorageStore.test.ts).

Cases the promoted code needs:

- version 1 record loads as `{ "version": 2, "session": null }`;
- default, running and paused records round-trip unchanged;
- version 2 falls back to defaults when `session` is missing, is not an object or `null`, has an unknown `status`, or has a missing, non-numeric or non-finite time field;
- the two existing expectations of `{ "version": 1 }` and the version 1 default are updated to version 2.
