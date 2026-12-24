# Test report — Milestone 1
Environment: Node 22, Express 4, curl, Linux container. **No browser available** in this environment.
| Test | Result |
|---|---|
| `node --check server.js`, `node --check public/video-studio.js` | Pass |
| `GET /api/state` empty → `{at:0,data:null}` | Pass |
| `POST /api/state` valid, then GET returns same data | Pass |
| `POST /api/state` invalid body → 400 | Pass |
| `POST /api/state` > 900 KB → 413 | Pass |
| `TEAM_KEY` set: no key / wrong key → 401; right key → 200 | Pass |
| `POST /api/projects` valid → 201 `rev 1`; invalid kind → 400 | Pass |
| `PUT` with correct rev → `rev 2`; with stale rev → **409** | Pass |
| Revision list shows previous revision | Pass |
| List projects filtered by kind | Pass |
| Path-traversal id → 400 | Pass |
| Unknown `/api/*` → JSON 404 | Pass |
| Delete project → ok | Pass |
| `/api/config` exposes booleans only, no secrets | Pass |
| Video Studio save/open/history/conflict UI in a browser | **Not tested** |
| Post Studio team sync button end-to-end in a browser (contract matches by code reading and curl) | **Not tested** |
| MP4 export / audio sync / playback | **Not tested** (carried over from previous round) |
| Real Azure / Anthropic / avatar calls | **Not tested** (no keys) |

## Post Studio UI update (sidebar + social icons) — jsdom tests on the real index.html
Run with jsdom (DOM only, app scripts disabled). **Not tested in a real browser**: drag-to-resize feel, html2canvas export of the new icons, visual appearance.
| Test | Result |
|---|---|
| All 116 sidebar element ids preserved after wrapping sections | Pass |
| 9 section headers become toggles; each followed by a body | Pass |
| Defaults: main sections open, 4 heavy sections collapsed | Pass |
| Click toggles / reopens; state saved in localStorage | Pass |
| Jump chips + open-all / collapse-all | Pass |
| Resize handle exists; double-click resets width variable; body grid uses `--sbw` (340px default) | Pass |
| 8 social icons generated as data-URI SVG images with the accent colour; unknown platform falls back to globe | Pass |
| All icon SVGs are well-formed XML | Pass |

## Clean-structure refactor (server layers + front-end file split)
| Test | Result |
|---|---|
| `npm test`: 10 automated API tests (state, projects CRUD, rev conflict 409, 15-revision cap, path traversal, TEAM_KEY, config exposes no secrets, TTS/AI with fake fetch, avatar adapter registration) | Pass |
| `node --check` on every server and public JS file | Pass |
| Original vs refactored front-end loaded in jsdom over HTTP (canvas/fonts stubbed): DOM, localStorage, window globals, exposed functions, uncaught errors | Identical |
| Found & fixed during this test: top-level `document.fonts.load().then(render)` in an early file ran before `brand-kit.js` loaded → moved to `main.js` | Fixed |
| Real browser (visual check, export PNG/ZIP/PDF, Video Studio, MP4) | **Not tested** (no browser here) |
