# Changelog — focus-session

## focus-session — run a 25-minute focus session that survives closing the app

**What:** You can start a 25-minute focus session, watch the remaining time, pause, resume or stop it, and see on screen when it is completed. The session follows real time: it keeps running while the app is closed, reloaded or in a background tab, and a session whose end passed meanwhile shows as completed. A paused session stays paused. A stopped session is never completed.

**Why:** This is the core of the app; breaks and today's count both build on a completed focus session ([spec](../spec.md) §1, §2). A saved session holds either its end time or its frozen remaining time ([ADR-0001](../adr/0001-save-session-as-end-time-or-frozen-remaining.md)), and completion is derived from the end time and never saved ([ADR-0002](../adr/0002-derive-completion-from-end-time.md)).

**How to use:** Open the app and press **Start focus session**. While it runs you can **Pause** or **Stop**; while paused, **Resume** or **Stop**. Stop asks for no confirmation. When the time runs out, the completion stays on screen until you start a new session.

**Known limits:**
- The end is shown on screen only: no sound, notification or countdown in the tab title.
- Several open tabs do not stay in sync.
- The timer follows the device clock. Moving the clock back far enough that more than 25 minutes appear to be left returns the app to its ready state. The dropped session can reappear if the clock is corrected and the app reopened before another session is saved over it ([spec](../spec.md) §3).
- If the browser refuses to save, the session works in the open app but is not restored after reopening. No warning is shown.
- A new second can appear on screen up to about 0.25 s late, because the screen refreshes four times a second.

**Operational notes:**
- Migration: the saved record in `localStorage` goes from version 1 to version 2 (adds `session`). The app converts it when it reads it; there is nothing to run on deploy ([data model](../data-model.md)).
- Feature flag / config: none.
- Rollback: revert the merge and redeploy. The previous build treats a version 2 record as unknown and falls back to defaults, so any saved session is lost.

**Acceptance criteria delivered:** AC-01 to AC-14 ([spec](../spec.md) §5).
