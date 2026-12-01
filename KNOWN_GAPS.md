# Known Gaps

Last reviewed: 2026-12-01.

## External / blocked

| ID | Gap | Why it is blocked | Current behavior |
|---|---|---|---|
| GAP-001 | Live reference comparison | CDP-controlled browser met Cloudflare “Just a moment…” on 2026-12-01 | Uses stored 2026-11-30 captures; no new live measurements claimed |
| GAP-003 | Image generation | Uses the public Pollinations endpoint by default; free tier allows one image per 45 s and output carries a watermark | Gallery, chat tool, Stop, and retry work. A 402/503 is shown in the error card; override `VITE_IMAGE_API_URL` / `VITE_IMAGE_API_KEY` for another provider |
| GAP-004 | Realtime voice / TTS | No authorized realtime provider | Browser STT dictation and voice mode send/TTS are wired in a secure context; tailnet HTTP :5180 auto-redirects to HTTPS :8457. Realtime audio is still not claimed |
| GAP-005 | Plugin OAuth | No provider authorization flow | Public directory works; Connect is disabled with an OAuth-not-configured notice, and legacy local Connected flags are discarded |
| GAP-021 | General web search | Bing RSS returned unrelated cached results when probed; DDG/Brave blocked automated access | Web search uses the Wikipedia API, so current-events and non-encyclopedic queries are limited; the answer cites real Wikipedia URLs |
| GAP-023 | Multi-user isolation | Local single-account build with no identity provider | SQLite rows are not partitioned by user; local logout only hides the UI |
| GAP-024 | Image editing / variations | The public provider exposes text-to-image only | Generated images can be opened, downloaded, copied, or deleted; no image-to-image edit is claimed |
| GAP-026 | Continue after stop | No captured continuation control | Stopping preserves partial text; resuming uses a new user turn rather than a one-click continuation |
| GAP-027 | Upload progress | Uploads use fetch without byte progress events | Small files complete immediately; failures surface a toast, but no percentage bar is shown |

## Unfinished / partial

| ID | Gap | Current state | Next action |
|---|---|---|---|
| GAP-010 | Plugins loading skeleton | Library skeleton exists; live Plugins skeleton not captured | Capture the reference loading state, then reproduce |
| GAP-011 | Settings controls | 23 settings pages captured; some controls are visual or local-only | Audit each section against the capture and wire or disable explicitly |
| GAP-016 | Voice settings | Some advanced voice settings are local | Verify against captured states or label limitations |
| GAP-017 | Accessibility | Axe: 0 serious/critical on 9 routes; names, focus traps, and menu roles fixed | Run a manual screen-reader pass and review moderate landmark findings |
| GAP-018 | Account deletion | No account provider or deletion backend | UI explains the limitation and leaves data intact | Implement an authorized account-deletion flow |
| GAP-019 | Plugin section disclosure | Now expands/collapses; exact live transition unknown | Compare timing and chevron behavior when reference is available |
| GAP-020 | Scheduled Advanced | Time zone select and notification toggle now persist on the task | Compare option lists with a live capture |

## Deliberate limitations

- Account-specific conversation titles and profile data differ by design.
- Local authentication is not a real identity provider.
- The application never claims to be ChatGPT or OpenAI.
- No private tokens, cookies, conversation content, or credentials are stored in this repository.
