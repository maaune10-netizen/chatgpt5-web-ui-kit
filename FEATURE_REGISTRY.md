# Feature Registry

Reference: `chatgpt.com` (authorized free account), captures dated 2026-11-30.
Target: this repository.
Last evidence pass: 2026-12-01.

Status values: **PASS** verified by measurement or executable test · **PARTIAL** works but a reference state
or external integration is unverified · **BLOCKED** cannot be verified with available access · **NOT TESTED**.

| ID | Area | Feature | Status | Evidence / note |
|---|---|---|---|---|
| F-001 | Shell | Three-column app shell | PASS | `ui-parity/home.md`; sidebar 240, header 52, thread 640 |
| F-002 | Shell | Sidebar collapse to 52 | PASS | Prior parity run |
| F-003 | Shell | Sidebar drag resize 240–480 | PASS | Drag to 420 persisted; 600 clamps to 480; dragging below 240 collapses to 52 |
| F-004 | Shell | Header actions and title | PASS | Prior parity run |
| F-005 | Shell | Mobile sidebar drawer | PASS | 390×844 captures |
| F-006 | Shell | Deep links `/library`, `/images`, `/scheduled`, `/plugins` | PASS | 2026-12-01 route test; all five widths |
| F-007 | Shell | Deep link `/project/:id` | PASS | 2026-12-01 project test |
| F-008 | Shell | Back/Forward restores page | PASS | 2026-12-01 test: `/library` → Back → `/` |
| F-009 | Shell | Unknown route fallback | PARTIAL | `NotBuilt` state; no live unknown-route capture |
| F-010 | Sidebar | New chat | PASS | Prior flow test |
| F-011 | Sidebar | Images / Scheduled / Library / Plugins navigation | PASS | 2026-12-01 route test |
| F-012 | Sidebar | Recents and chat rows | PASS | Prior parity run |
| F-013 | Sidebar | Pinned and Projects sections | PASS | Prior parity run |
| F-014 | Sidebar | Account menu | PASS | 224×316 capture |
| F-015 | Sidebar | Temporary chat entry and modal | PASS | Ghost icon on empty home; account menu entry inside threads; active mode shows ghost + title; message excluded from API |
| F-016 | Sidebar | Explore menu | PARTIAL | Menu exists; only the observed Maps item is covered |
| F-020 | Menus | Conversation three-dot menu | PASS | Rebuilt from live capture |
| F-021 | Menus | Message actions menu | PASS | Prior parity run |
| F-022 | Menus | Project context menu | PASS | Create/rename/delete; move to project and remove verified through API and reload; submenu keyboard/Escape tested |
| F-023 | Menus | File and image actions | PARTIAL | Library viewer actions exist; live menu variants not fully captured |
| F-030 | Composer | Auto-growing textarea | PASS | Prior parity run; 200px cap |
| F-031 | Composer | Enter vs Ctrl+Enter setting | PASS | Prior keyboard test |
| F-032 | Composer | Send and stop | PASS | Client and mock SSE test |
| F-033 | Composer | Plus menu | PASS | Prior parity run |
| F-034 | Composer | Image upload, paste, drag/drop | PASS | Prior parity run |
| F-035 | Composer | Document attachments | PASS | 2026-12-01: chips, file-only send, reload, project, temporary |
| F-036 | Composer | Long-paste attachment | PASS | Prior flow test |
| F-037 | Composer | Dictation controls and streaming transcript | PASS | Tailnet HTTP redirects to HTTPS :8457; dictating replaces the field with a live 140-bar waveform and X/stop/send |
| F-038 | Composer | Voice mode / orb | PARTIAL | Browser STT/TTS wired; typed/speech turn stays open and speaks; realtime provider not verified |
| F-039 | Composer | Think toggle | PASS | Live computed style: `rgb(44,103,197)` at 10% |
| F-040 | Composer | Model picker | PARTIAL | Settings model browser lists live provider models and saves selection; per-chat switching/descriptions still missing |
| F-050 | Chat | Progressive streaming | PASS | Live opencode-go stream rendered `LIVE-CHECK-42` progressively in the thread |
| F-051 | Chat | Stop generation and preserved text | PASS | Mock SSE test |
| F-052 | Chat | Auto-scroll and reading-position hold | PASS | Prior parity run |
| F-053 | Chat | Markdown rendering | PASS | Prior parity run |
| F-054 | Chat | Code blocks, language labels, copy | PASS | Prior parity run |
| F-055 | Chat | Tables and bidi cells | PASS | Prior parity run |
| F-056 | Chat | Feedback, copy, read aloud, share | PASS | Prior interaction pass |
| F-057 | Chat | Edit, regenerate, branch | PASS | Retry regenerates into a versioned answer; inline edit truncates; Branch copies the thread |
| F-058 | Chat | Error card and retry | PASS | Prior parity run |
| F-059 | Chat | Citations / sources | PASS | Prior parity run |
| F-060 | Chat | Generative UI cards and canvas | PARTIAL | Component gallery exists; provider output not part of this pass |
| F-061 | Images | Trending gallery and My images viewer | PASS | Stored images render; open/download/Escape and card menu Download/Copy/Delete verified |
| F-062 | Images | Image generation | PASS | 2026-12-01: POST /api/images/generate saved a 768x768 JPEG; composer Enter showed a status, Stop aborted, provider failure surfaced Try again, and the card opened from My images |
| F-063 | Scheduled | Task list and schedule modal | PASS | List/create, persist, filter; Advanced time zone and notification values saved with each task |
| F-064 | Library | Tabs, search, grid/list, upload | PASS | Prior parity run |
| F-065 | Library | Text/PDF/image/file viewers | PASS | Prior flow test |
| F-066 | Library | Loading skeleton | PARTIAL | Library skeleton exists; live plugin skeleton not captured |
| F-067 | Plugins | Directory and categories | PASS | 19 categories / 114 rows |
| F-068 | Plugins | Public / Personal tabs | PASS | 2026-12-01: empty state, Add plugin, custom plugin visible |
| F-069 | Plugins | OAuth connection | BLOCKED | Connect is disabled with an explicit OAuth-not-configured notice; no fake success |
| F-070 | Projects | Create, open, rename, delete | PASS | Prior flow test; project page has an h1/name label, documented title, and 0 axe violations |
| F-071 | Projects | Project chat creation | PASS | 2026-12-01: URL becomes `/c/:id` |
| F-072 | Projects | Project files | PASS | 2026-12-01: message attachments aggregated on project page |
| F-073 | Projects | Project instructions / context | PASS | Stored in SQLite; saved from project page; injected as a system message; mock request verified |
| F-074 | Profile | Profile page and token activity | PASS | Prior parity run |
| F-075 | Search | Search chats modal and keyboard navigation | PASS | Prior parity run |
| F-076 | Share | Conversation share/copy link and link management | PASS | Token API, `/s/:token` read-only page, revoke 404, clipboard fallback, Data controls list/revoke verified |
| F-077 | Auth | Login modal and signed-out state | PARTIAL | Local auth only; modal and `/auth/login` share the form; email persists, private routes gated, local account deletion works |
| F-078 | Settings | Settings sections and routed pages | PARTIAL | 23 captured sections; all settings buttons/inputs have handlers; empty-list searches respond; provider-backed controls stay local or disabled |
| F-079 | Upgrade | Upgrade page | PASS | Prior visual pass |
| F-080 | Persistence | Conversations and messages in SQLite | PASS | API round-trip test |
| F-081 | Persistence | Message file attachments | PASS | `messages.files` migration; reload test |
| F-082 | Persistence | Files in library | PASS | Upload/list/raw/delete API |
| F-083 | Persistence | Drafts, theme, sidebar state | PASS | Prior parity run |
| F-084 | Persistence | Cross-tab synchronization | PASS | API writes reload other tabs; storage sync verified for theme, account, toggles, notifications, appearance, voice, Git provider, cookies, custom instructions, pet, keyboard, sidebar width |
| F-085 | Voice | Browser STT dictation | PASS | Mock recognition; live control capture |
| F-086 | Voice | Realtime conversation and TTS | PARTIAL | Web Speech STT + `speechSynthesis` TTS; authorized realtime provider still missing |
| F-087 | API | Client/SSE protocol | PASS | Mock SSE executes send → stream → stop |
| F-088 | API | Live model response | PASS | Authorized opencode-go key returned a live chat completion through `/api/chat` and the UI |
| F-089 | API | Attachment context | PASS | Text files are injected; user images become data URLs and reach the model |
| F-090 | Data controls | Export account data | PASS | JSON includes settings, conversations, archived, projects, and files |
| F-091 | Accessibility | Names and dialog focus | PARTIAL | Axe 0 on 23 settings routes, 8 shell routes, login, project, profile, conversation, and share page (light+dark); dialogs named and restore focus; manual screen-reader pass pending |
| F-092 | Tools | Web search from the composer | PASS | 2026-12-01: Wikipedia search results injected as system context; live answer cited two Wikipedia URLs; Sources row rendered |
| F-093 | Tools | Create image from the composer | PASS | 2026-12-01: chip, busy state, JPEG generation, assistant image persisted through reload and opened in the viewer |
| F-094 | Tools | Deep research from the composer | PASS | 2026-12-01: chip, Wikipedia context, 3328-char report with four source links |
| F-095 | Tools | Sketch pad | PASS | 2026-12-01: modal canvas accepted pointer strokes; Attach produced a PNG pending attachment. Live Sketch chrome was not captured |
| F-096 | Tools | Add from library | PASS | 2026-12-01: picker listed files, search filtered to one image, picking it closed the modal and showed the pending attachment |
| F-097 | Tools | Work in a project | PASS | 2026-12-01: picker listed New project and `h`; picking `h` opened `/c/:id` with `project_id` set in SQLite |
| F-098 | Clipboard | Copy on insecure HTTP | PASS | 2026-12-01: `navigator.clipboard` undefined and `isSecureContext` false on :5180; Copy still flipped to Copied via the execCommand fallback |
| F-099 | Feedback | Message rating persistence | PASS | 2026-12-01: Good response wrote `feedback=up`; reload reopened the menu with a checkmark |
| F-100 | Errors | Upload failure feedback | PASS | 2026-12-01: mocked 500 surfaced the server message in a toast, dropped the optimistic file; a real text upload still attached |
| F-101 | Errors | Search failure feedback | PASS | 2026-12-01: mocked 503 produced an assistant error card with `Web search failed: search down` and cleared the tool chip |
| F-102 | Errors | Image failure feedback | PASS | 2026-12-01: mocked 503 rendered `image down` instead of `[object Object]` |
| F-103 | Attachments | Text contents reach the model | PASS | 2026-12-01: uploaded `secret.txt`; the model answered only `BANANA-42` |
| F-104 | Attachments | Image understanding | PASS | 2026-12-01: uploaded the paper-boat JPEG with no text; the model answered `Boat` |
| F-105 | Rendering | LaTeX math | PASS | 2026-12-01: `$$x^2 + y^2 = z^2$$` rendered as one KaTeX block |
| F-106 | Rendering | Markdown images | PASS | 2026-12-01: seeded `![paper boat](…)`; the assistant row rendered one image with alt `paper boat` |
| F-107 | Tools | Arabic web search | PASS | 2026-12-01: Arabic query answered «عاصمة اليابان هي طوكيو» with two Arabic Wikipedia sources |
| F-108 | Testing | API smoke suite | PASS | `npm run smoke:api`: health, models, search, conversation/message create, feedback, and variant persistence; temp conversation removed |
| F-109 | Accessibility | Focus trap in tool dialogs | PASS | 2026-12-01: Library, Project, and Sketch dialogs moved focus inside and closed on Escape |
| F-110 | Security | Markdown URL sanitization | PASS | 2026-12-01: `javascript:` link rendered as `#`, HTTPS link kept; unsafe image sources are skipped |
| F-111 | Testing | Cross-width route sweep | PASS | 2026-12-01: 8 routes at 390 and 1280 had 0 page errors and 0 horizontal overflow |
| F-112 | Chat | Response variants | PASS | 2026-12-01: Retry produced `2/2`; Previous showed `1/2`; reload kept 2 variants and index 0 after switching |
| F-113 | Attachments | Context survives retry | PASS | 2026-12-01: `code.txt` context stored on the user row; a retry still answered `BANANA-42` |
| F-114 | Tools | Search context survives retry | PASS | 2026-12-01: 3959-char search context stored; retry cited Satya Nadella's Wikipedia page and built `2/2` |
| F-115 | Errors | Error card persistence | PASS | 2026-12-01: mocked chat 500 stored `error='mock chat down'` and the active variant index |
| F-116 | Chat | Scroll to latest message | PASS | 2026-12-01: scrolling up showed the button; clicking it returned to the bottom and hid the button at 1280 and 390 |
| F-117 | Chat | Read aloud stop | PASS | 2026-12-01: stubbed TTS showed `Stop reading` pressed; clicking stopped and restored `Read aloud` |
| F-118 | Theming | No dark flash and light contrast | PASS | 2026-12-01: boot script applies the theme before React; 26 routes ×2 themes ended with 0 serious/critical nodes |
| F-119 | Attachments | PDF text extraction | PASS | 2026-12-01: uploaded a generated PDF; `pdfjs-dist` extracted 59 chars and the model answered `PDF-777` |
| F-120 | Attachments | DOCX text extraction | PASS | 2026-12-01: generated DOCX reached the model through `mammoth`; answer `DOCX-888` |
| F-121 | Attachments | XLSX text extraction | PASS | 2026-12-01: generated workbook reached the model through SheetJS; answer `XLSX-999` with 65 chars of context |
| F-122 | Attachments | PPTX text extraction | PASS | 2026-12-01: generated 2-slide deck reached the model through JSZip; answer `PPTX-321` with 110 chars of context |
| F-123 | Errors | Retry from the error card | PASS | 2026-12-01: first chat call returned 500; Try again recovered `RECOVERED`; tool errors hide the button |
| F-124 | Attachments | Upload progress | PASS | 2026-12-01: XHR status appeared while the request was delayed, then cleared; success attached and a 500 toast removed the chip |
| F-125 | Chat | Continue after stop | PASS | 2026-12-01: seeded stopped "Once upon a time"; Continue appended " there was a fox." into the same row and cleared Stopped |
| F-126 | Settings | Usage analytics from real messages | PASS | 2026-12-01: Analytics showed 33 replies · 106,163 tokens (91,772 input / 14,391 output), grouped by model |
| F-127 | Settings | Tool activity from real turns | PASS | 2026-12-01: Analytics showed Web search 1 run and Image generation 3 runs from stored messages |
| F-128 | Images | My images excludes uploads | PASS | 2026-12-01: source backfill marked 8 generated / 6 uploaded; My images showed 8 and no `sketch-*` upload |
| F-129 | Images | Open chat and regenerate | PASS | 2026-12-01: card menu showed Open chat → `/c/:id`; mocked Regenerate showed Creating image and added a card |
| F-130 | Settings | Empty-state search feedback | PASS | 2026-12-01: Passwords/Plugins/Code Review searches now update their empty-state text |
| F-131 | Auth | Login email capture | PASS | 2026-12-01: Continue stays active; an invalid click focuses the field and native validation blocks it; valid email stored `gpt5.email` and survived reload |
| F-132 | Account | Local account deletion | PASS | 2026-12-01: `DELETE /api/account` wipes projects, chats, messages, files, shares, events; guarded by header; UI clears `gpt5.*`/`settings:*`, signs out, reloads; dialog fits 360/390 |
| F-133 | Auth | Full `/auth/login` page | PASS | 2026-12-01: SVG wordmark at 30/26, 392px form, 52px social buttons, email/Continue, Try it first, footer; light/dark 0 axe at 1280/390/360; Try it first stays signed out, valid email signs in |
| F-134 | Shell | Per-route document title | PASS | 2026-12-01: `/` → ChatGPT; images/scheduled/library/plugins/explore/codex/settings/login and `/c/:id` titles verified |
| F-135 | Sidebar | Recents section menu | PASS | 2026-12-01: menu flips above when space is short, fits 360/390/1280, and Escape closes it |

## Counts

- PASS: 105
- PARTIAL: 11
- BLOCKED: 1
- NOT TESTED: 0
- Total registered: 117

A PASS is a verified behavior, not an assertion that every visual state matches the reference.
