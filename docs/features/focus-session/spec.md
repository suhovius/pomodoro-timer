---
status: Draft
owner: "Suhovius"
reviewers: ["Suhovius"]
updated_at: "2026-12-05"
feature_size: "S"
---

# Spec — focus-session

> **Glossary:** [CONTEXT](../../../CONTEXT.md) (project-wide; no feature-scoped glossary)
> **Reference module / docs / channels used:** [idea-brief.md](../../idea-brief.md) §2–§8, [architecture-map.md](../../architecture-map.md) `## Conventions` and `## Constraints & known tech-debt`, [roadmap.md](../../roadmap.md) step 2 and decision D1. No reference module: the skeleton has no feature code yet.

## 1. Context

People who want to structure their work into focused intervals need a simple, distraction-free way to run one focus session: start it, see how much of it is left, and see when it is over. This is the core of the app; the following break and the daily count both build on it. The intended audience is owner-reported design intent, and the project's primary purpose is a workshop exercise in the build process ([idea-brief.md](../../idea-brief.md) §2–§3).

Why now: this is roadmap step 2, the first feature after the project skeleton. Breaks (step 3) and Today's count (step 4) both need a completed focus session, so they cannot start before it exists ([roadmap.md](../../roadmap.md) `## Dependency graph`).

Committed approach: a Pomodoro user starts a fixed 25-minute focus session, can pause, resume or stop it, watches the remaining time, and sees on screen when it ends. The session follows real time rather than the app being open: it keeps running while the app is closed, in a background tab, or the device sleeps, and a focus session whose end passed meanwhile is a completed focus session (roadmap decision D1). A stopped focus session is never completed.

Traceability:

- Fixed 25-minute length, on-screen-only end signal, no sound or notifications: [idea-brief.md](../../idea-brief.md) §5 and §7 (owner-accepted).
- Keeps running while closed; an end that passed meanwhile counts as completed: roadmap decision D1 (owner, roadmap review), recorded here as AC-09 and AC-10.
- Pause, resume and stop: owner decision in this specify run (2026-12-05). The brief was silent on ending a session early; pause/resume was chosen over "stop only" and "no controls".
- Missing or damaged saved data falls back to defaults, and a failed save does not stop the timer: [architecture-map.md](../../architecture-map.md) `## Conventions`, recorded here as AC-12 and AC-13.

## 2. Goals

- A Pomodoro user can run a focus session from start to completion, with pause, resume and stop, without any setup.
- The remaining time the Pomodoro user sees is always correct, including after the app was in a background tab, closed or reloaded.
- A completed focus session is unambiguously told apart from a stopped one, so Breaks and Today's count can build on it without redefining it.

## 3. Non-goals

- **Breaks and the daily count.** No break follows a completed focus session yet, and nothing is counted; those are roadmap steps 3 (`breaks`) and 4 (`todays-count`).
- **Sound, system notifications or a countdown in the browser tab's title.** The end is shown on screen only, per the brief's core-only scope ([idea-brief.md](../../idea-brief.md) §5, §7); a user working in another window may miss it, which the brief accepts.
- **Custom focus length.** Every focus session is 25 minutes; custom durations are out of scope for the first version ([idea-brief.md](../../idea-brief.md) §5).
- **Live sync between several open tabs or windows.** A session started in one tab appears in another only after that tab is reloaded or reopened; the app is used in one tab at a time.
- **Guarding against device clock changes.** The remaining time follows the device's clock. Moving the clock forward ends the session sooner. Moving it back usually ends it later, but moving it back far enough that more than 25 minutes appear to be left makes the saved session impossible, and the app starts fresh in its ready state (AC-12). The dropped session is not overwritten at that moment: if the clock is corrected and the app reopened before another session is saved over it, it is restored, and shows as completed if its end has passed. This is an accepted edge case.

## 4. User stories

### US-01: Start a focus session

**As a** Pomodoro user
**I want** to start a 25-minute focus session with one action
**So that** I can begin focused work immediately, without any setup

### US-02: Watch the remaining time

**As a** Pomodoro user
**I want** to see how much time is left in the running focus session
**So that** I know how long I still have to focus

### US-03: See when the focus session ends

**As a** Pomodoro user
**I want** the screen to show clearly when my focus session has completed
**So that** I know I can stop focusing

### US-04: Pause and resume a focus session

**As a** Pomodoro user
**I want** to pause a running focus session and resume it later
**So that** a short interruption does not cost me the time I have already focused

### US-05: Stop a focus session early

**As a** Pomodoro user
**I want** to stop a running or paused focus session
**So that** I can abandon a session I no longer want, without it counting as completed

### US-06: Keep my session when I come back

**As a** Pomodoro user
**I want** my focus session to carry on correctly while the app is closed, in the background or reloaded
**So that** closing the tab or putting the laptop to sleep does not lose or distort my session

## 5. Acceptance criteria

### AC-01 (US-01) — happy

**Given** a Pomodoro user has no running or paused focus session
**When** the Pomodoro user starts a focus session
**Then** the app shows a running focus session with 25:00 remaining, and offers to pause or stop it instead of starting another

### AC-02 (US-02) — happy

**Given** a Pomodoro user has a running focus session and the app is visible
**When** time passes
**Then** the app shows the remaining time counting down in minutes and seconds, never more than one second away from the true remaining time

### AC-03 (US-03) — happy

**Given** a Pomodoro user has a running focus session and the app is visible
**When** its 25 minutes run out
**Then** the app shows on screen that the focus session is completed, and offers to start a new focus session; the completion stays on screen until a new focus session is started

### AC-04 (US-04) — happy

**Given** a Pomodoro user has a running focus session
**When** the Pomodoro user pauses it
**Then** the app shows the focus session as paused, the remaining time stops changing, and the app offers to resume or stop it

### AC-05 (US-04) — happy

**Given** a Pomodoro user has a paused focus session with some remaining time
**When** the Pomodoro user resumes it
**Then** the remaining time counts down again from the value it had when paused, and the focus session completes that much time after resuming

### AC-06 (US-05) — happy

**Given** a Pomodoro user has a running or paused focus session
**When** the Pomodoro user stops it
**Then** the app returns to its ready state immediately, without asking for confirmation, with the offer to start a focus session, shows no completion, and the stopped focus session is not a completed focus session

### AC-07 (US-01) — domain invariant

**Given** a Pomodoro user has a running or paused focus session
**When** the Pomodoro user looks for a way to start another focus session
**Then** the app offers none, because only one focus session exists at a time; the current one must complete or be stopped first

### AC-08 (US-06) — cross-context

**Given** a Pomodoro user has a running focus session
**When** the Pomodoro user closes or reloads the app and reopens it before the session's end
**Then** the app shows the focus session still running, with the remaining time reduced by the time that passed while the app was closed

### AC-09 (US-06) — cross-context

**Given** a Pomodoro user has a running focus session
**When** the Pomodoro user closes the app, or the device sleeps, and the app is next opened after the session's end
**Then** the app shows the focus session as completed; the completion stays on screen until a new focus session is started

### AC-10 (US-03) — cross-context

**Given** a Pomodoro user has a running focus session and the app is in a background tab
**When** the session's end passes and the Pomodoro user returns to the app's tab
**Then** the app shows the focus session as completed within one second of returning

### AC-11 (US-06) — cross-context

**Given** a Pomodoro user has a paused focus session
**When** the Pomodoro user closes the app and reopens it later
**Then** the app shows the focus session still paused, with the same remaining time as when it was paused

### AC-12 (US-06) — error

**Given** the app's saved session is missing, unreadable or impossible, such as a running session with more than 25 minutes left
**When** the Pomodoro user opens the app
**Then** the app opens in its ready state with the offer to start a focus session, and does not fail or show a broken timer

### AC-13 (US-01) — error

**Given** the browser refuses to let the app save its data
**When** the Pomodoro user starts, pauses, resumes or stops a focus session
**Then** the focus session still behaves as described in the open app and completes on time, and the app shows no warning; only restoring it after the app is reopened is lost

### AC-14 (US-06) — authorization

**Given** a Pomodoro user has a running or paused focus session in one browser
**When** the app is opened in a different browser, browser profile or device
**Then** that app shows no focus session and cannot control it, because a focus session belongs only to the browser it was started in and there are no accounts

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Remaining-time accuracy while visible | shown value within ≤ 1 s of the true remaining time | `domain` and `app` tests with a fake clock; one manual run against a stopwatch over a full 25-minute session |
| Screen refresh while running and visible | ≥ 1 update per second | `ui` test with a fake clock |
| Catch-up after returning or reopening | correct remaining time, or the completion, shown ≤ 1 s after the app becomes visible | `app` tests with the fake clock moved forward; manual check in a background tab |
| Pause accuracy | a resumed session completes its frozen remaining time after resuming, ± 1 s | `domain` tests with a fake clock |
| Response to start, pause, resume and stop | screen shows the new state ≤ 100 ms after the action | manual check with the browser's performance panel |
| Restore after reopening | running and paused sessions restored in 100 % of reopenings where the browser allows saving | `infra` and `app` tests with fake storage |

## 6.1 Security / privacy

- **Data classification:** internal: personal, non-sensitive timing state that never leaves the Pomodoro user's browser.
- **Personal data touched:** none. The saved session holds only its state (running until a moment in time, or paused with some time left), with no identity.
- **AuthZ/AuthN impact:** none added; there are no accounts. A focus session is confined to the browser and site that created it.
- **Abuse cases:**
  - Another person using the same browser profile: sees and can control the focus session. Accepted, as for any local app state on a shared computer.
  - Hand-edited saved data: an impossible session, such as one with more than 25 minutes left, is treated as damaged and the app falls back to its ready state (AC-12).
  - Site data cleared by the Pomodoro user or the browser: the session is lost and the app opens in its ready state.
- **Security review:** N/A: no accounts, no server, no personal data and no new trust boundary.

## 7. Metrics / KPIs

- **Acceptance criteria covered by passing automated tests** — baseline: 0 of 14, target: 14 of 14 when `review` runs.
- **Worst gap between the shown remaining time and a stopwatch over one full 25-minute session** — baseline: not measurable (no timer exists yet); measurement plan: one manual run during `ship`, against a phone stopwatch; target: ≤ 1 s at the `ship` check.
- **Reopen scenarios that restore correctly in a manual check** (reopen while running, while paused, and after the end passed) — baseline: 0 of 3, target: 3 of 3 at the `ship` check.

## 8. Open questions

None. The open roadmap decisions do not touch this feature: D2 (which day a session counts toward) blocks Today's count, and D3 (workshop success criteria) blocks nothing ([roadmap.md](../../roadmap.md) `## Open decisions`).

## Test plan

Written before the tests: `implement` writes each test below at the level given.

### Levels

| Level | Meaning in this feature |
|---|---|
| unit | A `domain` rule, the `app` hook or one `infra` adapter on its own, with a fake clock, fake ticker and fake storage as needed |
| component | The `FocusTimer` screen on its own: given a state, what it shows, which actions it offers and what they call |
| integration | The whole app rendered and driven through its screen, with the real saved-record adapter over an in-memory key-value stand-in for browser storage, and a fake clock and ticker |

Not used: contract (no server or API), e2e and e2e-through-UI (no automated real-browser run; see [Manual checks](#manual-checks)), visual-regression (one plain screen with no approved baseline), load (see [NFR validation](#nfr-validation)).

### AC coverage

File key: D = `src/domain/focusSession.test.ts`, H = `src/app/useFocusSession.test.ts`, S = `src/infra/localStorageStore.test.ts`, T = `src/infra/browserTicker.test.ts`, C = `src/ui/FocusTimer.test.tsx`, A = `src/ui/App.test.tsx`, R = `src/ui/App.reopen.test.tsx`.

| AC | Test name | Level | File | Expected outcome |
|---|---|---|---|---|
| AC-01 | start creates a running session ending 25 minutes ahead | unit | D, H | running with the full 25 minutes, saved once |
| AC-01 | running screen offers only pause and stop | component | C | running label, 25:00, pause and stop, no start |
| AC-01 | pressing start shows the running session at once | integration | A | 25:00 shown with no time advance |
| AC-02 | remaining time is derived from the end time | unit | D, H | correct value at any moment, with nothing saved on ticks |
| AC-02 | ticker fires several times a second | unit | T | ticks at its cadence and stops after unsubscribe |
| AC-02 | remaining time is shown as minutes and seconds rounded up | component | C | 1 499 001 ms shows 25:00, 1 ms shows 00:01 |
| AC-02 | screen counts down as time passes | integration | A | after one second and one tick, shows 24:59 |
| AC-03 | session completes exactly at its end time | unit | D, H | running 1 ms before the end, completed at and after it |
| AC-03 | completed screen offers a new start | component | C | completion label and start only, no time |
| AC-03 | completion stays until a new session starts | integration | R | still completed after more ticks; start begins a new running session |
| AC-04 | pause freezes the remaining time | unit | D, H | paused with the time left, saved |
| AC-04 | paused session does not count down | integration | R | same time after time passes; resume and stop offered |
| AC-05 | resume sets a new end time from the frozen value | unit | D, H | running, ending that much after now, saved |
| AC-05 | resumed session completes its frozen time later | integration | R | counts down from the paused value, then completes |
| AC-06 | stop discards a running or paused session | unit | D, H | no session, saved, never completed |
| AC-06 | stop returns to ready without confirmation | integration | R | ready at once from running and from paused; still ready after reopening past the old end |
| AC-07 | start is ignored while a session is running or paused | unit | D, H | session unchanged, nothing saved |
| AC-07 | running and paused screens offer no second start | component | C | no start action in either state |
| AC-08 | reopening before the end keeps the session running | integration | R | remaining time reduced by the time closed |
| AC-09 | reopening after the end shows the completion | integration | R | completed, and still completed on a further reopen |
| AC-10 | ticker fires when the page becomes visible | unit | T | one immediate tick on becoming visible |
| AC-10 | a single late tick completes the session | integration | R | completion shown after that one tick |
| AC-11 | reopening a paused session keeps it paused | integration | R | paused with the same remaining time |
| AC-12 | impossible sessions are rejected | unit | D, H | more than 25 minutes left is dropped on load, with nothing saved |
| AC-12 | unreadable or wrongly shaped records fall back to defaults | unit | S | default record, no failure |
| AC-12 | damaged saved data opens the ready state | integration | R | start offered, no broken timer |
| AC-12 | a clock moved back drops the session on a tick or before an action | unit | H | ready on a tick with nothing saved; pause and stop save no session; start begins a new one |
| AC-01, AC-04, AC-05, AC-06 | focus stays on the first action of the new state | component | C | focus on that button after each action |
| AC-03, AC-12 | focus moves from a removed Stop | component | C | on completion or a dropped session, focus on start; focus outside the timer unchanged; none taken on open |
| AC-03 | state changes are announced | component | C | the label changes inside one status region that leaves out the time |
| AC-13 | a refused write does not throw | unit | S, H | write ignored, session continues in memory |
| AC-13 | all actions work when every write is refused | integration | R | start, pause, resume, stop and completion behave normally; no warning |
| AC-14 | a second browser sees no session | integration | R | app over separate empty storage is ready; the first session is unaffected |

### Edge cases / error paths

| Case | AC | Level | File | Expected outcome |
|---|---|---|---|---|
| nothing saved yet | AC-12 | integration | R | ready state |
| saved text is not readable as data, not an object, or of an unknown version | AC-12 | unit | S | default record |
| current-version record with a missing session, unknown status, or missing or non-finite time | AC-12 | unit | S | default record |
| running session ending exactly 25 minutes ahead, and just beyond | AC-12 | unit | D | first accepted, second rejected |
| paused session with zero, negative or more than 25 minutes left | AC-12 | unit | D | rejected |
| clock moved back leaving exactly 25 minutes | AC-12 | unit | H | session kept |
| clock moved back while paused | AC-12 | unit | H | paused session unaffected |
| browser storage cannot be accessed at all | AC-12 | unit | S | default record, app can still open |
| version 1 record | AC-12 | unit | S | converted to the current version with no session |
| default, running and paused records saved and loaded again | AC-08, AC-11 | unit | S | unchanged |
| pause or stop after the end but before the next tick | AC-03, AC-06 | unit | D, H | completed, nothing saved |
| resume of a session that is not paused | AC-05 | unit | D | session unchanged |
| start from a completed session | AC-03 | unit | D, H | new running session, saved |
| screen is closed while a session runs | AC-02 | unit | H | ticker subscription is released |

### Test data and cleanup

- **Seed:** each test builds its own saved record inline, in the shapes of [data-model.md](data-model.md); there are no shared fixtures.
- **Dependency:** the only owned store is browser storage. Integration tests use the real adapter over a new in-memory key-value stand-in; refused writes come from a stand-in whose write fails.
- **Cleanup:** per test. New storage, clock and ticker each time, and the rendered app is removed afterwards.

### NFR validation

No load run applies: one user, one session, no server. Each numeric §6 target is checked as one scenario.

| Target (§6) | Scenario (rate, duration) | Metric and threshold | Verified by |
|---|---|---|---|
| Remaining-time accuracy while visible | one session over its full 25 minutes | shown value within ≤ 1 s of true remaining time | unit (D, H) at boundary times; manual stopwatch run |
| Screen refresh | one session, ticker at one tick per 250 ms | ≥ 1 screen update per second | unit (T) for the cadence; integration (A) for the update on a tick |
| Catch-up after returning or reopening | one return or reopening after the clock moved past or short of the end | correct time or completion shown ≤ 1 s after visible | integration (R) on one tick or on open; manual background-tab check |
| Pause accuracy | one pause and resume per session | completes the frozen time after resuming, ± 1 s | unit (D) |
| Response to actions | one start, pause, resume or stop | new state shown ≤ 100 ms after the action | integration (A, R) with no time advance; manual performance-panel check |
| Restore after reopening | one reopening each while running and while paused | 100 % restored where saving is allowed | unit (S, H); integration (R) |

### Manual checks

Run by hand at `ship`: a full 25-minute session against a stopwatch; catch-up in a background tab; action response in the browser's performance panel; reopening while running, while paused and after the end (§7).

### CI placement

- **Every PR:** all unit, component and integration tests; they run without real waiting.
- **Before release:** the manual checks above.
