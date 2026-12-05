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
- **Guarding against device clock changes.** The remaining time follows the device's clock. Moving the clock forward ends the session sooner. Moving it back usually ends it later, but moving it back far enough that more than 25 minutes appear to be left makes the saved session impossible, and the app starts fresh in its ready state (AC-12). This is an accepted edge case.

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
