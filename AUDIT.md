# Technical audit — baseline (before Milestone 1)
Inspected: the ZIP (`index.html`, `video-studio.js`, `server.js`, `package.json`, `.env.example`, `README.md`) and the standalone `nexus-post-studio (5)` HTML. The ZIP files are byte-identical to what was delivered in the previous round; the standalone HTML equals the ZIP `index.html` minus the Video Studio `<script>` tag and title.

## Structure
- `public/index.html` (~257 KB): original Post Studio, single file, vanilla JS. Libs from cdnjs: html2canvas, JSZip, jsPDF. Persistence: `localStorage` (+ backup file download). Has a **team sync** feature (`/api/state`, header `x-team-key`) written for a Vercel deployment.
- `public/video-studio.js` (~28 KB): Video Studio overlay. Canvas renderer, preview, MP4 export via WebCodecs + mp4-muxer (CDN), TTS/AI/avatar calls to the backend.
- `server.js`: Express. Routes: `GET /api/config`, `POST /api/tts` (Azure), `POST /api/ai/scenes` (Anthropic), `/api/avatar/*` (adapter stub, none registered).

## Findings
| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | Post Studio calls `/api/state` (GET/POST). The Express server had no such route, so team sync returned 404 | High (broken feature) | **Fixed in M1** |
| 2 | Video projects only in `localStorage` + manual JSON file; no server persistence, no history | High | **Fixed in M1** (versioned project store) |
| 3 | No auth on future shared data; server listened on all interfaces | High | **Fixed in M1** (TEAM_KEY, default bind 127.0.0.1) |
| 4 | Last-write-wins risk when saving | Medium | **Fixed in M1** (optimistic `rev`, HTTP 409) |
| 5 | Unknown `/api/*` returned HTML 404 and errors leaked defaults | Low | Fixed in M1 (JSON 404/errors) |
| 6 | MP4 export, WebCodecs path, audio mixing: written, **never executed in a browser** | High (unverified) | Open — needs browser test |
| 7 | Avatar compositing into MP4 not implemented; no provider adapter registered | Medium | Open |
| 8 | Single 257 KB HTML + one 28 KB JS file; no modules, no design tokens, no app shell | Medium | Open (Phase 2) |
| 9 | mp4-muxer loaded from jsDelivr at export time (offline export fails) | Low | Open |
| 10 | Marketing strategy, agent, calendar, asset library, review workflow: **do not exist** | — | Open (Phases 4, 7) |

## What was verified in this milestone (executed)
Server API tests via curl — see `TEST_REPORT.md`. Client code: `node --check` only.
