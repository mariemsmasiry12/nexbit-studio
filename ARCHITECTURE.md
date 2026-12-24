# Architecture & decisions
_Code layout and SOLID mapping: see `docs/STRUCTURE.md`. The server is split into config / routes / services / stores / middleware; the Post Studio inline script is split into `public/js/post-studio/*` with identical behaviour._

**D1 — Keep vanilla HTML/JS; no React migration yet.** The Post Studio is 257 KB of working code with its own state and exports. A rewrite has high regression risk and no user benefit. New workspaces are added as separate ES modules loaded by an app shell; migrate a module to a framework only if it needs it.
**D2 — Node/Express + JSON-file store for now.** Atomic writes, one file per project, `rev` for optimistic concurrency, last 15 revisions kept. Fits a small team on one server. Swap for SQLite/Postgres behind the same `/api/projects` contract when multi-user concurrency or search is needed.
**D3 — One project envelope for all workspaces:** `{id, kind: campaign|post|video|calendar, name, campaignId, status: draft|review|approved|exported, rev, createdAt, updatedAt, data}`. `campaignId` links posts/videos/calendar entries to a campaign.
**D4 — Secrets only on the server.** AI = Anthropic adapter, TTS = Azure adapter, Avatar = pluggable `avatarAdapters`. Each reports availability via `/api/config`; UI shows honest unavailable states.
**D5 — Auth:** shared `TEAM_KEY` for now (not per-user). Real accounts/roles are required before real multi-user collaboration; not claimed here.
**D6 — Export:** keep in-browser WebCodecs MP4 until tested; add a server FFmpeg/Remotion renderer if long videos or Safari/Firefox support are required.

## Roadmap (acceptance criteria)
| Phase | Deliverable | Done when |
|---|---|---|
| **M1 (this)** | `/api/state` fix, versioned project store, Video Studio server save/open/history | API tests pass; Video Studio saves, reopens, restores a revision (browser test pending) |
| M2 | App shell: nav (Dashboard, Strategy, Agent, Calendar, Post, Video, Assets, Projects, Settings), design tokens, responsive | Keyboard-navigable; Post Studio unchanged; works at tablet width |
| M3 | Campaign brief + content calendar on `/api/projects` (`campaign`, `calendar`) | Create campaign → add plan items → link to a post/video |
| M4 | AI Marketing Agent with tool calls + approval step | Agent drafts a brief; nothing saved until user approves |
| M5 | Post Studio: server save, shared assets, brand presets | Save/reopen a post project; reuse a logo without re-upload |
| M6 | Video Studio: timeline UI, browser-verified MP4 + audio sync, avatar adapter | Exported MP4 plays in VLC/YouTube with audio in sync |
| M7 | Integration, review/comments, regression pass | Campaign → post + video end-to-end |
