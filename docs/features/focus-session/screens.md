---
status: draft
feature_size: "S"
tool: "code"
updated_at: "2026-12-05"
---

# Screens — focus-session

> The canonical **screen manifest** — every screen in every state — produced by `screens` (between
> `api` and `tasks`) and read by `tasks` (each `ui` task cites SCR ids + states), `implement`
> (builds the screen to the declared states) and `review` (the built screen must match this).
> Downstream stages reference **only this manifest** — never the raw Figma / `.pen` file.

## Source

- **Tool:** code. There is no `docs/design-system.md` yet, so no tool or component inventory is fixed; `code` is the default.
- **File:** inline wireframes below.
- **Inputs:** [spec.md](spec.md) §4 and §5, [sad.md](sad.md) §5, §6, §8. No `contracts/`: the app has no server and no API.
- **Noted gap:** there is no `ux-flows.md` (skipped for this feature, see [sad.md](sad.md) Inputs). The screen inventory is derived here from spec §4 and SAD §5: all six user stories happen on one screen, and the app has no routing (SAD §4).

## Screens

### SCR-01 — Focus session screen

Covers US-01 to US-06. The existing app shell with its "Pomodoro timer" heading stays in every state; `FocusTimer` renders below it.

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| default (ready) | No session: first open, after stop (AC-06) | NEW: FocusTimer | wireframe A |
| running | Session running, end time ahead: after start (AC-01), after resume (AC-05), restored on reopening (AC-08) | FocusTimer | wireframe B |
| paused | After pause (AC-04), restored on reopening (AC-11) | FocusTimer | wireframe C |
| success (completed) | End time reached while visible (AC-03), on returning to a background tab (AC-10) or on reopening (AC-09); also when pause or stop arrives after the end time but before the next tick (SAD §6) | FocusTimer | wireframe D |
| error (unusable saved data) | Saved record missing, unreadable, damaged or implausible (AC-12, SAD §6 flow 2), or a running session made implausible while the app is open by moving the clock back (SAD §6 flow 1). Looks exactly like default, with no error message | FocusTimer | wireframe A |
| error (save refused) | The browser refuses a write on start, pause, resume or stop (AC-13, SAD §6). The screen shows the state the action leads to, with no warning | FocusTimer | wireframe of that state |
| empty | N/A: "no session" is the default (ready) state; the screen has no list or collection | — | — |
| loading | N/A: the saved record is read synchronously from browser storage, with no network request | — | — |
| validation | N/A: the screen takes no input; the 25-minute length is fixed (spec §3) | — | — |

#### Content per state

| State | State label | Remaining time | Actions, in order |
|---|---|---|---|
| default (ready) | none | not shown | Start focus session |
| running | Focus session running | `mm:ss`, counting down | Pause, Stop |
| paused | Paused | `mm:ss`, frozen | Resume, Stop |
| success (completed) | Focus session completed | not shown | Start focus session |

#### Behaviour rules

- Remaining time is whole seconds rounded up, as `mm:ss`: 25:00 right after starting. When the end time is reached, the completion replaces the time, so 00:00 never appears (SAD §8).
- While running and visible, the shown value updates at least once per second and stays within 1 s of the true remaining time (AC-02, spec §6).
- Start, pause, resume and stop show the new state within 100 ms (spec §6).
- Actions not listed for a state are not rendered. In particular, running and paused offer no way to start another focus session (AC-01, AC-07).
- Stop asks for no confirmation and leads to default (ready), never to completed (AC-06).
- The completion stays on screen until a new focus session is started (AC-03, AC-09).
- A browser that did not start the session shows default (ready) and cannot control it (AC-14).
- Keyboard focus is not lost when the state changes. After an action, focus is on the first action button of the new state, which is the same element in every state. If Stop is removed while it has focus (completion or a dropped session), focus moves to that first button. Focus outside the timer is left alone, and opening the screen takes no focus.
- The state label sits in a `role="status"` region that is always present, so each change is announced. The remaining time is outside it.
- Actions are native buttons. Styles live in `FocusTimer.module.css` and take shared values from `src/ui/tokens.css`.

#### Wireframes

A — default (ready)

```text
+--------------------------------------+
|            Pomodoro timer            |
|                                      |
|        [ Start focus session ]       |
+--------------------------------------+
```

B — running

```text
+--------------------------------------+
|            Pomodoro timer            |
|                                      |
|        Focus session running         |
|                25:00                 |
|                                      |
|         [ Pause ]   [ Stop ]         |
+--------------------------------------+
```

C — paused

```text
+--------------------------------------+
|            Pomodoro timer            |
|                                      |
|                Paused                |
|                12:34                 |
|                                      |
|         [ Resume ]  [ Stop ]         |
+--------------------------------------+
```

D — success (completed)

```text
+--------------------------------------+
|            Pomodoro timer            |
|                                      |
|       Focus session completed        |
|                                      |
|        [ Start focus session ]       |
+--------------------------------------+
```

## New components

| Component | Why no existing primitive fits | Registered in design-system |
|---|---|---|
| FocusTimer | There is no component inventory and `src/ui/` holds only the `App` shell; SAD §5 plans this component for the state label, remaining time and actions | pending |
