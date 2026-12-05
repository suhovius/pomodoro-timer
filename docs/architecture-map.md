---
status: current
mode: greenfield-bootstrap
updated_at: "2026-12-05"
reflects_commit: "deecdd3"
language: "typescript 6.0 (node 26)"
build_cmd: "npm run build"
test_cmd: "npm test"
lint_cmd: "npm run lint"
migration_tool: ""
frontend: "react 19 + css modules"
---

# Architecture map — pomodoro-timer

> The **target foundation** for a repository with no source code yet, to be materialized by `scaffold`. Paths below are planned, not cited from code. Intent comes from [idea-brief.md](idea-brief.md).

## Stack

- Language / runtime: TypeScript 6.0 (not 7.x: `typescript-eslint` 8.74.0 requires `<6.1.0`); Node 26 for tooling. [ADR-0001](adr/0001-browser-only-react-typescript-app.md)
- Frameworks: React 19, Vite 8, npm. No server.
- Build / test / lint: `npm run build` / `npm test` (Vitest 5, Testing Library) / `npm run lint` (ESLint 10, `typescript-eslint`).
- CI: one GitHub Actions workflow running lint, test and build. The repository has no remote yet.
- Versions were read from the npm registry on 2026-12-05.

## C4 — system as it is

Target baseline.

```mermaid
C4Container
    title Target containers - pomodoro-timer
    Person(user, "User", "Works in focus intervals")
    Container(app, "Pomodoro web app", "TypeScript, React, Vite", "Timer, breaks, count for today")
    ContainerDb(store, "Browser storage", "localStorage", "Versioned record of saved state")
    Rel(user, app, "Uses in a browser")
    Rel(app, store, "Reads and writes")
```

## Module inventory

| Module | Path | Layers | Wired at | Responsibility |
|---|---|---|---|---|
| domain | `src/domain/` | domain | imported by `src/app/` | Pure timer rules: intervals, break sequence, daily count. No React or browser access |
| app | `src/app/` | app | used by `src/ui/` | React hooks that coordinate rules, clock and storage |
| infra | `src/infra/` | infra | passed in from `src/main.tsx` | Browser adapters: `localStorage`, clock |
| ui | `src/ui/` | ports | mounted from `src/main.tsx` | Components and their CSS Modules |

## Conventions (cited — the rules a new feature must match)

- **Module wiring / registration:** `src/main.tsx` creates the browser adapters and passes them in. `ui` depends on `app`, which depends on `domain`; `infra` implements interfaces declared in `app`; `domain` imports nothing from other layers. [ADR-0002](adr/0002-layered-source-layout.md)
- **Error handling:** missing, unreadable or damaged saved data falls back to defaults; a failed write does not stop the timer.
- **IDs:** none needed; no entities require identity.
- **Persistence / DB access:** only `src/infra/` touches `localStorage`. The saved record carries a numeric schema version. [ADR-0003](adr/0003-persist-state-in-localstorage.md)
- **Migrations:** no database and no migration tool. A change to the saved record raises its version and adds a tested conversion function in `src/infra/`.
- **Timekeeping:** remaining time is derived from a saved end timestamp and an injected clock, never from counting ticks.
- **Tests:** `*.test.ts(x)` next to the code. `domain` and `app` tests use a fake clock and fake storage; `ui` tests use Testing Library with jsdom.
- **Inter-module communication:** direct function calls.
- **UI / styling (if a frontend exists):** React function components with CSS Modules; shared values as CSS custom properties.

## Datastores

| Store | Engine | Accessed via | Notes |
|---|---|---|---|
| Saved app state | Browser `localStorage` | storage adapter in `src/infra/` | Per browser and origin; lost when site data is cleared |

## Frontend / UI foundation

- **Component library / design system:** in-repo components in `src/ui/`; no third-party kit.
- **Design tokens:** CSS custom properties in `src/ui/tokens.css`.
- **Styling approach:** CSS Modules.
- **Shared primitives:** none yet.
- **State / data-fetching:** React state and hooks; no state or data-fetching library.
- **Closest UI precedent:** none yet.

## Where things live / closest precedents

- A new timer rule goes in `src/domain/`, with its coordination in `src/app/` and its screen part in `src/ui/`.
- A new browser capability gets an interface in `src/app/` and an adapter in `src/infra/`.
- There is no existing feature to copy yet.

## Constraints & known tech-debt

- First version is core only: no accounts, task lists, custom durations, past-days history, sound or notifications ([idea-brief.md](idea-brief.md) §5).
- Browsers can throttle timers in background tabs, so the screen may refresh late; the timekeeping rule keeps the remaining time correct.
- Behavior when the app is closed or the device sleeps during an interval is not decided; `specify` settles it.

## Reconciliation with the authored architecture doc

No authored architecture doc; this map is the current reference.
