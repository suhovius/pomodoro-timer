---
status: Draft
owner: "Suhovius"
reviewers: ["Suhovius"]
updated_at: "2026-12-05"
feature_size: "S"
target_surfaces: [web-frontend]
---

# Software Architecture Document — focus-session

<!-- 12 Arc42 sections. Empty section → <!-- N/A: <one-line reason> -->. -->
<!-- C4 Context (L1) lives inline in §3. C4 Container (L2) lives inline in §5. -->
<!-- Numbers in §10 come VERBATIM from spec.md §6 NFR — no inventing, no rounding. -->

> **Inputs:** [spec.md](spec.md), [CONTEXT.md](../../../CONTEXT.md), [architecture-map.md](../../architecture-map.md), project ADRs [0001](../../adr/0001-browser-only-react-typescript-app.md)–[0003](../../adr/0003-persist-state-in-localstorage.md), the skeleton source at commit `312d3fb`. No `ux-flows.md`: that stage was skipped for this feature at the workshop's request.
>
> **Numbering:** ADR numbers in this document refer to this feature's `adr/` folder unless written "project ADR-NNNN", which refers to `docs/adr/`.

## 1. Introduction and goals

**Intent.** Give the Pomodoro user a single screen that runs a 25-minute focus session from start to completion, with pause, resume and stop, and whose remaining time stays correct whether the app is visible, in a background tab, reloaded or closed. A completed focus session is told apart from a stopped one by one shared rule, so Breaks and Today's count can build on it (spec §2).

**Top-3 quality goals (1-liners; full scenarios in §10):**

1. Remaining-time correctness: the shown time never drifts more than a second from the true remaining time, including after a background tab or a reopening.
2. Durability of the session: a running or paused session is restored after reloading or closing the app, and a damaged or impossible record never breaks the app.
3. Responsiveness: start, pause, resume and stop show their new state immediately.

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| Pomodoro user | Runs focus sessions and relies on the remaining time and completion shown | No |
| Owner (Suhovius) | SAD approval; Breaks and Today's count build on this design | Yes |

<!-- Decision overrides (¶4) — populated by the critic resolution loop, empty otherwise. -->

## 2. Constraints

**Technical.**
- TypeScript 6.0.x (must stay below 6.1 while `typescript-eslint` 8.74.0 is used), Node 26 for tooling, npm (project ADR-0001, architecture-map `## Stack`).
- React 19 function components with CSS Modules, built by Vite 8; Vitest 5 with Testing Library and jsdom for tests; ESLint 10.
- Browser-only: no server, no accounts. Persistence is the browser's `localStorage` through one versioned record (project ADR-0003).
- Four layers, `domain` ← `app` ← `ui`, with `infra` implementing interfaces declared in `app`; `domain` imports nothing from other layers (project ADR-0002).

**Organisational.**
- Effort budget: size S, about a week of a single builder (spec frontmatter, roadmap step 2).
- Deadline: none fixed; the trigger is the workshop exercise (idea brief §4).
- Team: one builder, the owner, working with agents.

**Conventions.**
- [CLAUDE.md](../../../CLAUDE.md) and architecture-map `## Conventions`: only `src/infra/` touches `localStorage`; the saved record carries a numeric schema version, and a change to it raises the version and adds a tested conversion function in `src/infra/`; missing, unreadable or damaged data falls back to defaults; a failed write does not stop the timer; remaining time is derived from a saved end timestamp and an injected clock.
- A new browser capability gets an interface in `src/app/` and an adapter in `src/infra/`, created in `src/main.tsx` and passed in.
- No IDs, no third-party component kit, state library or data-fetching library; shared style values are CSS custom properties in `src/ui/tokens.css`.

**Regulatory / external.**
- None: no personal data, no accounts, no server (spec §6.1, security review N/A).

## 3. Context and scope

The Pomodoro user opens the app in their own browser and runs one focus session at a time. Everything happens inside that browser: the app reads the time from the device clock and keeps its session in the browser's storage for this site. Nothing leaves the device, and there is no other system to talk to.

<!-- brownfield: skeleton at 312d3fb — four empty-feature layers, a version-1 saved record with only `version`, a localStorage adapter with fallback to defaults, an App shell with a heading. No feature code to reuse. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| Pomodoro user | Person | Starts, pauses, resumes and stops a focus session; watches remaining time and completion |
| Browser storage for this site | System (external to the app, owned by the browser) | Holds the saved record between visits; may refuse writes or lose data when site data is cleared |
| Device clock | System (external, owned by the operating system) | Supplies the current time; may be changed by the user (spec §3) |

External services: none, deliberately (no server, no accounts in the first version). The trust boundary is the saved record: it is read back as untrusted input and validated before use (spec AC-12, §6.1).

**C4 Context (L1):**

```mermaid
C4Context
    title focus-session - System Context

    Person(pomodoroUser, "Pomodoro user", "Works in focus intervals in their own browser")
    System(app, "Pomodoro web app", "Runs one focus session at a time and shows its remaining time and completion")
    System_Ext(storage, "Browser storage", "Per-site storage that keeps the saved record between visits")
    System_Ext(clock, "Device clock", "Current time, set by the operating system")

    Rel(pomodoroUser, app, "Starts, pauses, resumes, stops and watches a focus session", "Browser")
    Rel(app, storage, "Reads and writes the saved record")
    Rel(app, clock, "Reads the current time")
```

## 4. Solution strategy

**Target surface:** `web-frontend` only. The spec's single role, the Pomodoro user, uses the app in a browser, and project ADR-0001 already fixed a browser-only app with no server. One surface, no blast radius beyond ADR-0001, so no new ADR.

**UI architecture (web-frontend):** a client-side single-page app, already fixed by project ADR-0001 (static files, no server). State lives in one React hook in `src/app/`; there is no routing, because the feature is one screen. No new ADR.

**Top strategic choices (the seeds for ADRs):**

1. **The session is saved as an end time while running and a frozen remaining time while paused** ([ADR-0001](adr/0001-save-session-as-end-time-or-frozen-remaining.md)). Remaining time is `end time − now` from an injected clock, which is the repo's timekeeping convention applied to pause and resume. The record changes only on the Pomodoro user's actions, never on a tick, so a refused write cannot disturb a running session. Serves quality goals 1 and 2.
2. **Completion is derived, not saved** ([ADR-0002](adr/0002-derive-completion-from-end-time.md)). A running session whose end time is at or before now is a completed focus session. The same rule covers an open screen, a background tab and a session that ended while the app was closed, and it gives Breaks and Today's count the exact completion moment. Serves quality goals 1 and 2.
3. **Timer rules are pure functions; refresh is driven by an injected ticker.** `src/domain/` holds the session rules as functions of `(session, now)`; `src/app/` re-evaluates them on each tick of a `Ticker` capability that fires several times a second and immediately when the page becomes visible again. Tests replace both the clock and the ticker with fakes, so every accuracy target is checked without real waiting. Serves quality goals 1 and 3.

Each tactical decision in later sections should trace to one of these seeds. Tactical decisions that *contradict* a strategic choice are red flags — surface them in §11.

## 5. Building block view

The feature follows the repo's four-layer layout (project ADR-0002). The rules sit in `domain`, coordination in one `app` hook, browser access in `infra` adapters behind `app` interfaces, and the screen in `ui`. `src/main.tsx` creates the adapters and passes them to `App`. The only data store is the existing saved record, which moves from version 1 to version 2.

**Internal decomposition:**

```
src/
├── domain/
│   └── focusSession.ts        25-minute length; session states (none, running with end time,
│                              paused with remaining time); start / pause / resume / stop;
│                              view(session, now) → ready | running | paused | completed + remaining;
│                              isPlausible(session, now)
├── app/
│   ├── stateStore.ts          SavedState version 2 = { version, session }; StateStore interface (existing)
│   ├── clock.ts               Clock interface: now()
│   ├── ticker.ts              Ticker interface: subscribe(onTick) → unsubscribe
│   └── useFocusSession.ts     loads once, drops implausible sessions (on open, tick, action), re-evaluates view on each tick,
│                              saves on each action; returns view + start/pause/resume/stop
├── infra/
│   ├── localStorageStore.ts   reads version 1 or 2, converts 1 → 2 (no session), validates shape (existing, extended)
│   ├── systemClock.ts         Clock from the device time
│   └── browserTicker.ts       Ticker from a 250 ms interval plus the page-visibility event
├── ui/
│   ├── FocusTimer.tsx         mm:ss remaining, state label, the actions allowed in each state
│   ├── FocusTimer.module.css  styles from tokens.css custom properties
│   └── App.tsx                renders FocusTimer with the hook's result (existing, extended)
└── main.tsx                   creates store, clock and ticker; passes them to App (existing, extended)
```

**C4 Container (L2):** one container for the one declared surface, `web-frontend`. Its internal layers are the folder tree above.

```mermaid
C4Container
    title focus-session - Containers

    Person(pomodoroUser, "Pomodoro user", "Works in focus intervals")

    System_Boundary(system, "Pomodoro timer") {
        Container(webapp, "Pomodoro web app", "TypeScript, React 19, single-page app", "web-frontend: FocusTimer screen, useFocusSession hook, focus-session rules, browser adapters")
        ContainerDb(storage, "Saved record", "Browser localStorage", "Version 2: version and session")
    }

    System_Ext(clock, "Device clock", "Current time")

    Rel(pomodoroUser, webapp, "Starts, pauses, resumes, stops, watches", "Browser")
    Rel(webapp, storage, "Reads on open, writes on each action")
    Rel(webapp, clock, "Reads the current time")
```

## 6. Runtime view

**Critical flow 1: start, tick and complete while the app is open**

```mermaid
sequenceDiagram
    actor PomodoroUser as Pomodoro user
    participant UI as ui FocusTimer
    participant Hook as app useFocusSession
    participant Rules as domain focusSession
    participant Infra as infra adapters
    PomodoroUser->>UI: starts a focus session
    UI->>Hook: start
    Hook->>Infra: reads now from the clock
    Hook->>Rules: start at now gives running with end time now plus 25 min
    Hook->>Infra: saves session
    alt the browser refuses the write
        Infra-->>Hook: write ignored, session keeps running in memory
    end
    loop on every tick, about four times a second and when the page becomes visible
        Infra-->>Hook: tick
        Hook->>Rules: is the session plausible at now
        alt implausible, the clock was moved back leaving more than 25 minutes
            Hook-->>UI: ready state, nothing saved
        else plausible
            Hook->>Rules: view of session at now
            Rules-->>Hook: running with remaining time, or completed once end time has passed
            Hook-->>UI: remaining time and state
        end
        UI-->>PomodoroUser: shows mm:ss, the completion with the offer to start again, or the ready state
    end
```

**Critical flow 2: reopening the app**

```mermaid
sequenceDiagram
    actor PomodoroUser as Pomodoro user
    participant UI as ui FocusTimer
    participant Hook as app useFocusSession
    participant Rules as domain focusSession
    participant Infra as infra adapters
    PomodoroUser->>UI: opens or reloads the app
    UI->>Hook: mounts
    Hook->>Infra: loads the saved record
    Infra-->>Hook: version 2 record, or version 1 converted, or defaults if missing or damaged
    Hook->>Rules: is the session plausible at now
    alt implausible, such as more than 25 minutes left
        Hook-->>UI: ready state
    else running and end time still ahead
        Hook-->>UI: running with remaining time reduced by the time closed
    else running and end time passed
        Hook-->>UI: completed focus session
    else paused
        Hook-->>UI: paused with the same remaining time
    else no session
        Hook-->>UI: ready state
    end
    UI-->>PomodoroUser: shows the restored state
```

Pause, resume and stop follow flow 1's action path: the hook applies the rule (`pause` stores the remaining time, `resume` stores `now + remaining` as the end time, `stop` clears the session) and saves once. Before applying the rule, the hook checks plausibility at now: an implausible session counts as no session, so pause or stop on it shows the ready state and saves that there is no session. The `sequences` stage maps every spec §5 AC onto these flows or new ones.

### Start a focus session

US-01. AC-01, AC-07, AC-13.

```mermaid
sequenceDiagram
    autonumber
    actor user as user
    participant ui as ui
    participant service as service
    participant store as data-store

    Note over user,store: Precondition: the app is open
    alt a focus session is running or paused
        ui-->>user: offers only the actions for the current session, none to start another
    else ready state or completed focus session
        ui-->>user: offers to start a focus session
        user->>ui: starts a focus session
        ui->>service: requests start
        service->>service: reads the current time and sets the end time 25 minutes ahead
        service-->>ui: running focus session with 25 minutes remaining
        ui-->>user: shows 25:00 and offers to pause or stop
        service->>store: saves the running session
        Note over service,store: persists saved record (session running until its end time)
        alt the write is accepted
            store-->>service: confirms
        else the browser refuses the write
            store-->>service: refuses
            service->>service: keeps the session in memory and shows no warning
        end
    end
    Note over user,store: Postcondition: exactly one focus session exists, and it is restorable only if the write was accepted
```

### Pause and resume a focus session

US-04. AC-04, AC-05, AC-13.

```mermaid
sequenceDiagram
    autonumber
    actor user as user
    participant ui as ui
    participant service as service
    participant store as data-store

    Note over user,store: Precondition: a focus session is running
    user->>ui: pauses the focus session
    ui->>service: requests pause
    service->>service: reads the current time and checks the end time
    alt the end time is still ahead
        service->>service: freezes the remaining time
        service-->>ui: paused focus session
        ui-->>user: shows the unchanging remaining time and offers to resume or stop
        service->>store: saves the paused session
        Note over service,store: persists saved record (session paused with its remaining time)
        opt the browser refuses the write
            store-->>service: refuses
            service->>service: keeps the paused session in memory and shows no warning
        end
        user->>ui: resumes the focus session
        ui->>service: requests resume
        service->>service: reads the current time and adds the frozen remaining time to get a new end time
        service-->>ui: running focus session
        ui-->>user: counts down from the paused value and offers to pause or stop
        service->>store: saves the running session
        Note over service,store: persists saved record (session running until its new end time)
        opt the browser refuses the write
            store-->>service: refuses
            service->>service: keeps the running session in memory and shows no warning
        end
    else the end time has already passed
        service-->>ui: completed focus session
        ui-->>user: shows the completion and offers to start a new focus session
    end
    Note over user,store: Postcondition: a resumed session completes its frozen remaining time after resuming
```

### Stop a focus session early

US-05. AC-06, AC-13.

```mermaid
sequenceDiagram
    autonumber
    actor user as user
    participant ui as ui
    participant service as service
    participant store as data-store

    Note over user,store: Precondition: a focus session is running or paused
    user->>ui: stops the focus session
    ui->>service: requests stop
    service->>service: reads the current time and checks the session
    alt paused, or running with the end time still ahead
        service->>service: discards the session without marking it completed
        service-->>ui: ready state
        ui-->>user: shows the offer to start, with no confirmation question and no completion
        service->>store: saves that there is no session
        Note over service,store: persists saved record (no session)
        opt the browser refuses the write
            store-->>service: refuses
            service->>service: stays in the ready state and shows no warning
        end
    else running with the end time already passed
        service-->>ui: completed focus session
        ui-->>user: shows the completion and offers to start a new focus session
    end
    Note over user,store: Postcondition: a stopped focus session is never a completed focus session
```

### Runtime coverage

| Spec item | Shown in |
|---|---|
| US-01 | Start a focus session; critical flow 1 |
| US-02, US-03 | Critical flow 1 |
| US-04 | Pause and resume a focus session |
| US-05 | Stop a focus session early |
| US-06 | Critical flow 2 |
| AC-01, AC-07 | Start a focus session |
| AC-02, AC-03 | Critical flow 1, tick loop |
| AC-04, AC-05 | Pause and resume a focus session |
| AC-06 | Stop a focus session early |
| AC-08, AC-09, AC-11 | Critical flow 2, running, ended and paused branches |
| AC-10 | Critical flow 1, tick when the page becomes visible |
| AC-12 | Critical flow 2, defaults and implausible branches; critical flow 1, implausible branch on a tick and the check before an action |
| AC-13 | Refused-write branches in start, pause and resume, and stop |
| AC-14 | Critical flow 2: another browser has no saved record, so it gets defaults and the ready state |

**Flags.**

- All flows are synchronous. The tick in critical flow 1 is a local screen refresh that never writes, so it needs no idempotency key, retry or dead-letter handling.
- The three flows above use generic participants (`service` stands for the `app` hook together with the `domain` rules, `data-store` for the saved record behind its `infra` adapter). Critical flows 1 and 2 keep the concrete names they were drawn with.
- Pause or stop arriving after the end time, but before the next tick, yields a completed focus session. This follows [ADR-0002](adr/0002-derive-completion-from-end-time.md) and no acceptance criterion states it, so it needs a `domain` test.
- Data model: every write replaces the one saved record. No lookup or index is implied.

## 7. Deployment view

<!-- N/A: reuses the existing deployment unit, no infra change; ships in the same static bundle, checked by the existing CI -->

## 8. Crosscutting concepts

| Concept | Convention | Where defined |
|---|---|---|
| Timekeeping | Remaining time = end time − `Clock.now()`; paused sessions hold remaining time and need no clock; never count ticks | architecture-map `## Conventions`; [ADR-0001](adr/0001-save-session-as-end-time-or-frozen-remaining.md) |
| Screen refresh | `Ticker` fires every 250 ms and immediately on the page becoming visible; a tick re-reads the clock and re-renders, dropping a session the clock made implausible; it never writes | here, §4 choice 3 |
| Displayed time | Whole seconds rounded up, as `mm:ss`: 25:00 right after starting, and the completion instead of 00:00 when the end time is reached | here |
| Persistence | Only `src/infra/` touches `localStorage`; versioned record, version 2 for this feature with a tested 1 → 2 conversion; saved on start, pause, resume and stop only | project ADR-0003; CLAUDE.md |
| Error handling | Missing, unreadable, wrongly shaped or implausible data falls back to the ready state; a refused write is ignored silently and the session continues in memory | architecture-map `## Conventions`; spec AC-12, AC-13 |
| Validation | `infra` checks the record's shape; `domain` `isPlausible` checks the rules (running end time no more than 25 minutes ahead; paused remaining time above zero and at most 25 minutes); `app` applies it on open, on every tick and before every action | here |
| Authentication / authorization | None: no accounts; a session belongs to the browser and site that saved it | spec §6.1, AC-14 |
| ID strategy | None needed | architecture-map `## Conventions` |
| Logging / observability | None: no server; no console noise in production | — |
| Internationalisation | N/A, English only | — |
| Styling | CSS Modules with values from `src/ui/tokens.css`; no component kit | CLAUDE.md |
| Testing | `domain` and `app` tests use a fake clock, a fake ticker and fake storage; `ui` tests use Testing Library with jsdom | CLAUDE.md |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| 0001 | Save a running session as its end time and a paused session as its frozen remaining time | Accepted | §4 |
| 0002 | Derive completion from the end time instead of saving a completed state | Accepted | §4 |

ADR files live under `docs/features/focus-session/adr/`. Inherited project decisions: [ADR-0001](../../adr/0001-browser-only-react-typescript-app.md) browser-only React app, [ADR-0002](../../adr/0002-layered-source-layout.md) four layers, [ADR-0003](../../adr/0003-persist-state-in-localstorage.md) versioned `localStorage` record.

## 10. Quality requirements

**QG-1. Remaining-time correctness**
- **When:** a focus session is running and the app is visible, or the Pomodoro user returns to the app or reopens it.
- **Then:** the shown value is within ≤ 1 s of the true remaining time; the screen refreshes ≥ 1 update per second; after returning or reopening, the correct remaining time, or the completion, is shown ≤ 1 s after the app becomes visible; a resumed session completes its frozen remaining time after resuming, ± 1 s (spec §6).
- **How verify:** `domain` tests of `view`, `pause` and `resume` with a fake clock at boundary times (0 s, 1 ms before and after the end, 24:59.001); `app` tests of `useFocusSession` with the fake clock moved forward and a fake ticker fired once, including a visibility tick; a `ui` test asserting one render per tick; one manual run against a stopwatch over a full 25-minute session.

**QG-2. Durability of the session**
- **When:** the app is reopened with a running, paused, completed, missing, version-1, damaged or implausible saved record, or the browser refuses writes.
- **Then:** running and paused sessions are restored in 100 % of reopenings where the browser allows saving; damaged or implausible data opens the ready state; a refused write leaves the session running in the open app (spec §6, AC-12, AC-13).
- **How verify:** `infra` tests of `localStorageStore` with fake storage: version 1 converts to version 2, wrong shapes fall back to defaults, a throwing `setItem` is swallowed; `domain` tests of `isPlausible`; `app` tests that mount the hook over each saved case and assert the restored view, and that move the fake clock back before a tick and before each action.

**QG-3. Responsiveness of actions**
- **When:** the Pomodoro user starts, pauses, resumes or stops a focus session.
- **Then:** the screen shows the new state ≤ 100 ms after the action (spec §6).
- **How verify:** the action updates React state synchronously before saving; a `ui` test asserts the new state right after the click with no timer advance; a manual check with the browser's performance panel.

## 11. Risks and technical debt

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| The Pomodoro user misses the end while working in another window (product risk, idea brief §6) | Medium | Accepted for the first version: completion is shown within 1 s of returning and stays until a new session starts; sound or notifications are a reversible later scope change | Suhovius |
| Today's count could count one completion twice, because the saved record does not say whether a completion was handled ([ADR-0002](adr/0002-derive-completion-from-end-time.md)) | Medium | Hand-over to `todays-count`: keep a marker such as the end time of the last counted session; the end time identifies each completion | Suhovius, before `todays-count` design |
| Breaks will replace the "completed" state with a break, changing what reopening shows | Low | `breaks` adds a break variant to the session field with a version 3 record and conversion, as the convention requires | Suhovius, before `breaks` design |
| Background tabs throttle timers, so the screen can be stale while hidden | Low | Remaining time is derived from the end time, and the ticker fires on the page becoming visible (AC-10) | Suhovius |
| Two open tabs overwrite each other's session; the last action wins | Low | Accepted non-goal (spec §3); a tab picks up the other's session on reload | Suhovius |
| Moving the device clock back far enough discards a running session as implausible | Low | Accepted edge case (spec §3) | Suhovius |
| A session discarded on a tick or on open stays saved, so after the clock is corrected a reopening can restore it, or show it completed | Low | Accepted edge case (spec §3, review 2026-12-05 F6); `todays-count` must allow for it when deciding what to count | Suhovius, before `todays-count` design |
| `architecture-map.md` `reflects_commit` is `deecdd3`, before the skeleton was built at `6ac39ac` | Low | The skeleton matches the planned layout; re-run `survey` if later features find drift | Suhovius |

**Accepted debt (acceptable in v1, plan to fix later):**
- Start time and paused durations are not kept, so statistics or past-days history would need a new record version ([ADR-0001](adr/0001-save-session-as-end-time-or-frozen-remaining.md)).
- The 25-minute length is a constant in `domain`; custom durations are out of scope (spec §3).

## 12. Glossary

| Term | Meaning |
|---|---|
| Pomodoro user | A person who uses the app in their own browser to work in focus intervals (CONTEXT.md) |
| focus session | A 25-minute interval of focused work that the Pomodoro user starts; not a break (CONTEXT.md) |
| completed focus session | A focus session whose full 25 minutes ran out; here, a running session whose end time is at or before now (CONTEXT.md, ADR-0002) |
| paused focus session | A focus session whose remaining time is frozen until resumed; saved as its remaining time (CONTEXT.md, ADR-0001) |
| remaining time | How long until the running interval ends, worked out from its end time; for a paused session, the frozen value (CONTEXT.md) |
| interval | A timed period of fixed length, either a focus session or a break (CONTEXT.md) |
| ready state | The screen with no running or paused session and the offer to start a focus session (spec AC-06, AC-12) — not yet in CONTEXT.md; candidate for `/sdd:glossary` |
| end time | The moment a running focus session completes, saved in the record (ADR-0001) |
| saved record | The single versioned entry the app keeps in the browser's storage; version 2 adds the session (project ADR-0003) |
| tick | A ticker signal that makes the app re-read the clock and re-render; it never saves, and changes the session only by dropping one the clock made implausible |
