---
status: Accepted
owner: "Suhovius"
reviewers: []
updated_at: "2026-12-05"
feature_size: ""
ticket: ""
---

# 0003 — Persist state in browser localStorage with a schema version

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Suhovius, with the survey agent

## Context

Today's count of completed focus sessions must survive closing and reopening the app, and there is no server.

## Decision drivers

- The count survives reopening (idea brief §7).
- No accounts (idea brief §5).

## Considered options

1. **`localStorage` with a versioned record** — saved in the user's browser.

The owner accepted this as part of the proposed foundation; no alternative store was put to them.

## Decision outcome

**Chosen:** option 1. Only `src/infra` accesses it, and bad data falls back to defaults.

## Consequences

**Positive**
- No database or server to run.

**Negative**
- Data stays in one browser and is lost if site data is cleared.

**Neutral**
- Moving to another store later needs a new adapter and a one-time data conversion.

## Links

- Idea brief: [idea-brief.md](../idea-brief.md)
- Architecture map: [architecture-map.md](../architecture-map.md)
- Related ADR: [0001](0001-browser-only-react-typescript-app.md)
