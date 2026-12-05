# pomodoro-timer

Browser-only Pomodoro tracker: TypeScript 6.0, React 19, Vite 8, Node 26, npm. No server.

The foundation is fixed in [docs/architecture-map.md](docs/architecture-map.md) and [docs/adr/](docs/adr/). Intent and scope: [docs/idea-brief.md](docs/idea-brief.md).

## Commands

- `npm run dev` — dev server
- `npm run build` — type check and production build
- `npm test` — Vitest, single run
- `npm run lint` — ESLint

## Layers

| Path | Responsibility |
|---|---|
| `src/domain/` | Pure timer rules: intervals, break sequence, daily count. No React or browser access |
| `src/app/` | React hooks that coordinate rules, clock and storage; interfaces for browser capabilities |
| `src/infra/` | Browser adapters implementing those interfaces |
| `src/ui/` | React components and their CSS Modules |

- `ui` depends on `app`, which depends on `domain`. `domain` imports nothing from other layers.
- `src/main.tsx` creates the browser adapters and passes them in.
- Layers call each other directly. Entities need no IDs.

## Conventions

- A new timer rule goes in `src/domain/`, with its coordination in `src/app/` and its screen part in `src/ui/`.
- A new browser capability gets an interface in `src/app/` and an adapter in `src/infra/`.
- Only `src/infra/` touches `localStorage`. The saved record carries a numeric schema version.
- There is no database or migration tool. A change to the saved record raises its version and adds a tested conversion function in `src/infra/`.
- Missing, unreadable or damaged saved data falls back to defaults. A failed write does not stop the timer.
- Remaining time is derived from a saved end timestamp and an injected clock, never from counting ticks.
- UI is React function components with CSS Modules. Shared values are CSS custom properties in `src/ui/tokens.css`. No third-party component kit, state library or data-fetching library.

## Tests

- `*.test.ts(x)` sits next to the code.
- `domain` and `app` tests use a fake clock and fake storage.
- `ui` tests use Testing Library with jsdom: start the file with `// @vitest-environment jsdom` and call `cleanup` after each test.

## TypeScript version

Stay on 6.0.x: `typescript-eslint` 8.74.0 requires `<6.1.0`.
