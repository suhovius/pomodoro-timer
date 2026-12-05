---
status: Living
updated_at: "2026-12-05"
---

# Domain Context — pomodoro-timer

<!--
CONTEXT.md is the domain glossary — not a spec and not a scratch pad. NO implementation
detail here (no datastore/broker/framework names, no API contracts) — only domain words
and the boundaries between them. Implementation choices live in the SAD and ADRs; behaviour
lives in spec.md.

Terms get fixed inline, the moment they surface in an interview / spec / review — never
batched «I'll consolidate later». Empty H2 → prune before commit; keep only the sections
that carry real content. ## Glossary is mandatory; the other two are optional.
-->

## Glossary

<!-- One line per term: name · one-sentence canonical definition · one-sentence boundary
     (what it is NOT / the concept it gets confused with). Alphabetical once there are a few. -->
- completed focus session — a focus session whose full 25 minutes ran out. NOT a focus session the Pomodoro user stopped early, which is not completed.
- focus session — a 25-minute interval of focused work that the Pomodoro user starts. NOT a break.
- interval — a timed period of fixed length, either a focus session or a break.
- paused focus session — a focus session whose remaining time is frozen until the Pomodoro user resumes it. NOT a stopped focus session, which is over and cannot be resumed.
- Pomodoro user — a person who uses the app in their own browser to work in focus intervals.
- remaining time — how long until the running interval ends, always worked out from its end time; for a paused focus session, the value frozen when it was paused. NOT a count of elapsed ticks.
