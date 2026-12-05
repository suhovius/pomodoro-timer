---
status: living
updated_at: "2026-12-05"
---

# Roadmap — pomodoro-timer

> **A decomposition, not a promise.** The overall idea broken into incremental steps: what each
> step is, where it comes from, how big it is — or that nobody has looked at it yet — and in which
> order, and parallel lanes, we walk them. **No dates** (except shipped history), **no scores** —
> order is the prioritization. The *solution* for any step lives in its `docs/features/<slug>/`
> spec, not here.

## Destination

A user can run focus sessions with their following breaks in the browser and see how many focus sessions they completed today, even after reopening the app.

## Steps

| # | Step | Source | Size | Status |
|---|---|---|:---:|---|
| 1 | **Project skeleton** (`_scaffold`): the app builds, boots and runs its tests, with the storage baseline and CI workflow in place | [architecture-map.md](architecture-map.md) `## Stack` | S | idea |
| 2 | **Focus session** (`focus-session`): the user starts a 25-minute focus interval, watches the remaining time and sees on screen when it ends | [idea-brief.md](idea-brief.md) `## 7. Recommendation` | S | shipped → [features/focus-session/](features/focus-session/spec.md) |
| 3 | **Breaks** (`breaks`): a 5-minute short break follows a focus session, and a 15-minute long break follows every 4th one | [idea-brief.md](idea-brief.md) `## 7. Recommendation` | S | idea |
| 4 | **Today's count** (`todays-count`): the user sees how many focus sessions they completed today, including after reopening the app | [idea-brief.md](idea-brief.md) `## 7. Recommendation` | S | idea |

## Not yet specified

| Area | What we'd have to learn | Blocks | How it gets sharpened |
|---|---|:---:|---|

## Out of scope

- Accounts — excluded from the core-only first version ([idea-brief.md](idea-brief.md) §5).
- Task lists and task management — the focus is the focus workflow (§5).
- Custom focus and break durations — excluded from the core-only first version (§5).
- History of past days — excluded from the core-only first version (§5).
- Sound alerts and system notifications — excluded from the core-only first version; the end of an interval is shown on screen only (§5, §7).

## Open decisions

| # | Question | Type | Owner | Blocks |
|---|---|:---:|:---:|:---:|
| D2 | Which day does a focus session count toward when it runs across midnight, or ends while the app is closed and is first seen on a later day? | grilling | human | 4 |
| D3 | Does the workshop exercise have its own success criteria beyond the app behavior? | grilling | human | — |

## Decisions so far

- Browser-only app in TypeScript and React, with no server → [ADR-0001](adr/0001-browser-only-react-typescript-app.md)
- Source split into domain, app, infra and ui layers → [ADR-0002](adr/0002-layered-source-layout.md)
- State is saved in `localStorage` with a schema version → [ADR-0003](adr/0003-persist-state-in-localstorage.md)
- Interval lengths are fixed, and only completed focus sessions are counted → [idea-brief.md](idea-brief.md) §7
- A running interval keeps running while the app is closed or the device sleeps; a focus session whose end passed counts as completed (owner, roadmap review; builds on the timekeeping rule; D1, recorded in the spec) → [architecture-map.md](architecture-map.md) `## Conventions`, [focus-session spec](features/focus-session/spec.md) AC-09
- Breaks are built before Today's count (owner, roadmap review) → [Execution path](#execution-path)

## Dependency graph

```mermaid
flowchart LR
  s1["1 · Project skeleton"] -->|needs the project layout and test harness| s2["2 · Focus session"]
  s2 -->|a break starts from a finished focus session| s3["3 · Breaks"]
  s2 -->|the count needs a completed focus session| s4["4 · Today's count"]
```

## Execution path

| Wave | Steps | Zone per step (why parallel-safe) | Unlocks |
|:---:|---|---|---|
| 1 | 1 | 1: repository root, `src/` (new) | 2 |
| 2 | 2 | 2: `src/domain/` (new), `src/app/` (new), `src/infra/` (new), `src/ui/` (new) | 3, 4 |
| 3 | 3 | 3: `src/domain/` (new), `src/app/` (new), `src/ui/` (new) | — |
| 4 | 4 | 4: `src/domain/`, `src/app/`, `src/infra/`, `src/ui/` | — |

Breaks and Today's count do not depend on each other. They sit in separate waves because both change the same zones.

## Shipped

| Step | Shipped | Link |
|---|---|---|
| 2 · Focus session (`focus-session`) | 2026-12-05 | [changelog](features/focus-session/_ship/changelog.md) · [PR #1](https://github.com/suhovius/pomodoro-timer/pull/1) |
