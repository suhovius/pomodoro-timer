---
status: Accepted
owner: "Suhovius"
reviewers: []
updated_at: "2026-12-05"
feature_size: ""
ticket: ""
---

# 0002 — Split the source into domain, app, infra and ui layers

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Suhovius, with the survey agent

## Context

The skeleton needs a folder layout that later features follow.

## Decision drivers

- Timer rules should be testable without a browser.
- The app is small, so the structure must stay light.

## Considered options

1. **Four layers** — `src/domain`, `src/app`, `src/infra`, `src/ui`.

The owner accepted this as part of the proposed foundation; no alternative layout was put to them.

## Decision outcome

**Chosen:** option 1. `domain` imports nothing from other layers.

## Consequences

**Positive**
- Timer and count rules can be tested with a fake clock and fake storage.

**Negative**
- More folders and interfaces than an app of this size strictly needs.

**Neutral**
- Changing the layout later means moving files and rewriting imports.

## Links

- Architecture map: [architecture-map.md](../architecture-map.md)
- Related ADR: [0001](0001-browser-only-react-typescript-app.md)
