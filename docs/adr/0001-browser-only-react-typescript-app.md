---
status: Accepted
owner: "Suhovius"
reviewers: []
updated_at: "2026-12-05"
feature_size: ""
ticket: ""
---

# 0001 — Build a browser-only app with TypeScript and React

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Suhovius, with the survey agent

## Context

The repository has no source code and the idea brief left platform and stack open. The foundation has to be fixed before the skeleton is built.

## Decision drivers

- Core-only scope with no accounts (idea brief §5).
- A workshop exercise on a small, clear app (idea brief §2).
- Tool versions must work together.

## Considered options

1. **React web app** — TypeScript, React and Vite, with no server.
2. **Plain TypeScript web app** — the same tools without React.
3. **Native app** — desktop or mobile.

## Decision outcome

**Chosen:** option 1, accepted by the owner as part of the proposed foundation: TypeScript 6.0, React 19, Vite 8, Vitest 5, ESLint 10, npm.

## Consequences

**Positive**
- Mainstream, small setup with only static files to host.

**Negative**
- More dependencies than plain TypeScript.
- TypeScript stays below 7 while `typescript-eslint` requires `<6.1.0` (checked at 8.74.0).

**Neutral**
- A desktop or mobile app would be a separate later step.

## Links

- Idea brief: [idea-brief.md](../idea-brief.md)
- Architecture map: [architecture-map.md](../architecture-map.md)
