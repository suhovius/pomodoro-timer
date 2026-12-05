# Data model audit — focus-session — 2026-12-05

Mode: greenfield. Route: quick, size S. Output: [data-model.md](../data-model.md).

## Staged conversions

- `docs/features/focus-session/migrations/01_upgrade_saved_record.up.ts`
- `docs/features/focus-session/migrations/01_upgrade_saved_record.down.ts`

They are staged and not yet part of the app. `implement` promotes them.

## Promotion hint

- The repo has no database, no migration tool and no `migrations/` folder. The convention is: raise the record's version and add a tested conversion function in `src/infra/` (architecture-map `## Conventions`).
- `STATE_VERSION` in `src/app/stateStore.ts` is 1, so this feature takes version 2. If another feature raises the version first, `implement` assigns the next free number.
- Promote the forward conversion into `src/infra/` with tests. The record types belong with `SavedState` and the session rules, as laid out in sad.md §5.

## Convention choices and deviations

| Item | Choice | Reason |
|---|---|---|
| Conversion language | TypeScript, not SQL | The store is a `localStorage` JSON record |
| Backward conversion | Staged, but not to be promoted | Required for reversibility at this stage. The repo convention asks only for a conversion to the new version, and the app has no path that would run a backward one |
| Field names | `session`, `status`, `endsAt`, `remainingMs`; `null` for no session | ADR-0001 fixes the shape; the identifiers and the millisecond unit were chosen in this stage, following the source's camelCase |
| IDs, foreign keys, audit columns, indexes | None | architecture-map `## Conventions`; the whole record is read and replaced under one key |
| Seeds | None | The default record is built in code |

## Self-check

| Check | Result |
|---|---|
| Naming matches the repo | Pass |
| Down reversibility | Pass: version 2 returns to a valid version 1 record; the saved session is lost |
| Foreign key indexes | Pass: no foreign keys |
| Convention adherence | Pass, with the two deviations above |

Also run: `tsc --strict` on the staged files, `npm run lint`, `npm run build`, `npm test` (10 tests passed), and `mmdc` on the ER diagram using the installed Google Chrome. All passed.

## Drift

None. `src/domain/` is empty, and `SavedState` in `src/app/stateStore.ts` and the shape check in `src/infra/localStorageStore.ts` both describe version 1, which is what the app saves today. No `_drift/` files.

## Breaking changes

None for users: version 1 records convert without loss. Rolling the app back to a version 1 build discards a saved session, because that build falls back to defaults.

## TBD

None.
