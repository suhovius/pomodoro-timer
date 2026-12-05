---
id: T9
title: "Build the FocusTimer component for every SCR-01 state"
layer: "ui"
deps: ["T8"]
blocks: ["T10"]
acs: ["AC-01", "AC-02", "AC-03", "AC-04", "AC-05", "AC-06", "AC-07"]
files_hint: ["src/ui/FocusTimer.tsx", "src/ui/FocusTimer.module.css", "src/ui/FocusTimer.test.tsx", "src/ui/tokens.css"]
owner: "Suhovius"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T9 — Build the FocusTimer component for every SCR-01 state

## Place in the sequence

- **Blocked by:** T8 — Add start, pause, resume and stop actions that save to useFocusSession · **Blocks:** T10 — Wire the store, clock and ticker through main.tsx and App to FocusTimer · **Wave:** 6, renders the finished hook result.
- **Lane:** own lane.

## Why (user story)

> **As a** Pomodoro user
> **I want** the screen to show clearly when my focus session has completed
> **So that** I know I can stop focusing
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task delivers the screen that shows the countdown, the paused value and the completion.

## Inlined context

> | State | State label | Remaining time | Actions, in order |
> |---|---|---|---|
> | default (ready) | none | not shown | Start focus session |
> | running | Focus session running | `mm:ss`, counting down | Pause, Stop |
> | paused | Paused | `mm:ss`, frozen | Resume, Stop |
> | success (completed) | Focus session completed | not shown | Start focus session |
>
> — `screens.md SCR-01, Content per state, verbatim` · full text: [screens.md](../screens.md)

> Remaining time is whole seconds rounded up, as `mm:ss`: 25:00 right after starting. When the end time is reached, the completion replaces the time, so 00:00 never appears.
> Actions not listed for a state are not rendered.
> Stop asks for no confirmation.
> Actions are native buttons. Styles live in `FocusTimer.module.css` and take shared values from `src/ui/tokens.css`.
>
> — `screens.md SCR-01, Behaviour rules, abridged` · full text: [screens.md](../screens.md)

> error (unusable saved data): looks exactly like default, with no error message. error (save refused): the state the action leads to, with no warning. empty, loading, validation: N/A.
>
> — `screens.md SCR-01, States, abridged` · full text: [screens.md](../screens.md)

> **Hard rule:** UI is React function components with CSS Modules. No third-party component kit, state library or data-fetching library.
>
> — `CLAUDE.md §Conventions, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

Reuse: `src/ui/tokens.css` custom properties. New component: `FocusTimer`, since `src/ui/` holds only the `App` shell (`screens.md §New components, abridged`). A hook or DOM test starts the file with `// @vitest-environment jsdom` and calls `cleanup` after each test (`CLAUDE.md §Tests, abridged`).

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [data-model.md](../data-model.md) ·
[screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy

> **Given** a Pomodoro user has no running or paused focus session
> **When** the Pomodoro user starts a focus session
> **Then** the app shows a running focus session with 25:00 remaining, and offers to pause or stop it instead of starting another
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — happy

> **Given** a Pomodoro user has a running focus session and the app is visible
> **When** time passes
> **Then** the app shows the remaining time counting down in minutes and seconds, never more than one second away from the true remaining time
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-03 — happy

> **Given** a Pomodoro user has a running focus session and the app is visible
> **When** its 25 minutes run out
> **Then** the app shows on screen that the focus session is completed, and offers to start a new focus session; the completion stays on screen until a new focus session is started
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-04 — happy

> **Given** a Pomodoro user has a running focus session
> **When** the Pomodoro user pauses it
> **Then** the app shows the focus session as paused, the remaining time stops changing, and the app offers to resume or stop it
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05 — happy

> **Given** a Pomodoro user has a paused focus session with some remaining time
> **When** the Pomodoro user resumes it
> **Then** the remaining time counts down again from the value it had when paused, and the focus session completes that much time after resuming
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-06 — happy

> **Given** a Pomodoro user has a running or paused focus session
> **When** the Pomodoro user stops it
> **Then** the app returns to its ready state immediately, without asking for confirmation, with the offer to start a focus session, shows no completion, and the stopped focus session is not a completed focus session
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 — domain invariant

> **Given** a Pomodoro user has a running or paused focus session
> **When** the Pomodoro user looks for a way to start another focus session
> **Then** the app offers none, because only one focus session exists at a time; the current one must complete or be stopped first
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Build `FocusTimer`, taking the `useFocusSession` result as props — `src/ui/FocusTimer.tsx`
- [ ] Format remaining time as `mm:ss`, whole seconds rounded up
- [ ] Style it, adding any shared values as tokens — `src/ui/FocusTimer.module.css`, `src/ui/tokens.css`
- [ ] Test the four states and the button callbacks — `src/ui/FocusTimer.test.tsx`

## Edge cases

| Case | Behaviour |
|---|---|
| 1 499 001 ms remaining | shows 25:00 |
| 1 ms remaining | shows 00:01 |
| completed | completion label and Start only; no time shown |
| running or paused | no way to start another session |

## Definition of Done

- [ ] Tests in `src/ui/FocusTimer.test.tsx` pass for the label, time and exact button list of all four SCR-01 states and for the `mm:ss` rounding.
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run build`, `npm test` and `npm run lint` are green
