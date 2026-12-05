---
status: Draft
owner: "Suhovius"
updated_at: "2026-12-05"
depth: "easy"
---

# Idea brief — pomodoro-timer

## 1. Raw idea

I want to build a simple, lightweight Pomodoro tracker for personal productivity. It's designed for people who want to structure their work into focused intervals with regular breaks.

The goal is to provide a distraction-free alternative to complex productivity apps. Most existing tools either offer too many features or focus primarily on task management rather than the actual focus workflow.

The app should make it effortless to start a focus session, manage breaks, and track daily productivity without unnecessary complexity.

## 2. Problem

- People who want to work in focused intervals with regular breaks lack a simple, distraction-free tool for it (owner-reported in §1; not independently checked). No concrete incident or personal experience was collected.
- "Most existing tools either offer too many features or focus primarily on task management" is an **assumption**. It was not researched, because the project's purpose (below) does not depend on a market gap.
- Owner decision: this is primarily **a workshop exercise**. The aim is to practise the build process on a small, clear app. Real-world adoption is not a goal.
- Desired product behavior (owner-reported, §1): starting a focus session, managing breaks and seeing daily productivity are effortless.

## 3. Users

- Builder: the owner, doing the workshop exercise (owner-reported).
- Intended audience of the app: people who want to structure their work into focused intervals with regular breaks (owner-reported design intent; no such user was consulted).
- No separate operator or support role identified.

## 4. Why now

The trigger is the workshop exercise (owner-reported). No deadline established.

## 5. Out of scope

Agreed through the owner's choice of "Core only" for the first version:

- Accounts.
- Task lists and task management: the focus is the focus workflow.
- Custom focus and break durations.
- History of past days.
- Sound alerts and system notifications.

No required platform or technology stack was stated.

## 6. Risks

Weakest consequential assumption: an interval ending can be noticed without sound or notifications. A user working in another window may miss it. Adding alerts later is a reversible scope change.

| Claim / question | Class | Source / origin | Finding / limit |
|---|---|---|---|
| Existing tools are too complex or task-centred | assumption | §1 | Not researched; no competitor was inspected |
| Primary purpose is a workshop exercise | owner-reported | interview, question 2 | Accepted decision |
| First version is the core only | owner-reported | interview, question 3 | Accepted decision |
| No existing code or contract constrains the work | source-verified | `git ls-files` at revision `33d457d`, 2026-12-05: no tracked files | Covers this repository only |

No independent critique was run: no access, data or public-contract change and no hard-to-reverse commitment. Risk checks were done inline.

## 7. Recommendation

**Direction (owner-accepted, question 4):** build a core-only Pomodoro tracker as the workshop exercise, then write its spec.

Accepted defaults, proposed by the interviewer and confirmed by the owner:

- Fixed intervals: 25 minutes of focus, a 5-minute short break, and a 15-minute long break after every 4th focus session.
- Today's count includes only completed focus sessions and survives closing and reopening the app.
- The end of an interval is shown on screen only.
- Platform and technology stack are decided later, at design.

**Intended observable result:** a user can start a focus session, go through the following break, and see how many focus sessions they completed today, including after reopening the app.

**Major tradeoff:** a small, simple scope in exchange for no alerts, customization or history. A user working in another window may miss the end of an interval.

**Alternatives not chosen:**

- Custom durations and past-days history: the owner chose "Core only".
- Sound or notifications: not selected for scope, and the option to add them was declined at question 4.
- Using an existing Pomodoro app instead of building (interviewer's assessment, not separately put to the owner): it would not provide the build practice the exercise is for.

Outcome: ready-for-specify

Next action: write the spec for `pomodoro-timer`.

## 8. Open questions

| Unknown | Consequence | Blocking | Verification action | Owner |
|---|---|---|---|---|
| Which platform and technology stack? | Shapes the architecture, and how reliably time and the daily count behave | nonblocking | Decide at design | Suhovius |
| What happens to a running interval if the app is closed or the device sleeps? | Affects what counts as a completed session | nonblocking | Settle in the spec | Suhovius |
| What marks the workshop exercise as successfully finished, beyond the app behavior in §7? | "Done" for the exercise could be judged differently | nonblocking | State it in the spec if the workshop has its own criteria | Suhovius |
| Do existing tools really leave a simplicity gap? | Matters only if the project later becomes a product for others | nonblocking | Compare existing Pomodoro apps before any such change of purpose | unassigned |
