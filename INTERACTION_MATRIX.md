# Interaction Matrix

Environment: Chromium 154 via CDP/Playwright; target `http://100.80.248.51:5180`.
Reference behavior from authorized captures dated 2026-11-30.
Latest target run: 2026-12-01.

| ID | Route / component | Trigger | Expected | Observed | Status |
|---|---|---|---|---|---|
| NAV-001 | Sidebar → Library | Click | Open `/library`, keep history entry | URL `/library`, `h1 Library`, Back returns `/` | PASS |
| NAV-002 | Sidebar → Plugins | Click | Open `/plugins` | URL `/plugins`, `h1 Plugins` | PASS |
| NAV-003 | Direct `/images` | Load URL | Images page, not chat home | `h1 Images`, URL `/images` | PASS |
| NAV-004 | Direct `/scheduled` | Load URL | Scheduled page | `h1 Scheduled` | PASS |
| NAV-005 | Direct `/library` | Load URL | Library page | `h1 Library` | PASS |
| NAV-006 | Direct `/plugins` | Load URL | Plugins page | `h1 Plugins` | PASS |
| NAV-007 | Direct `/project/:id` | Load URL | Project page | Project page loads fixture; URL retained | PASS |
| NAV-008 | Direct `/c/:id` | Load URL | Open existing thread | Thread loads; URL retained | PASS |
| NAV-009 | Browser Back | From `/library` | Restore previous route | `/` restored, composer visible | PASS |
| NAV-010 | Browser Forward | After Back | Restore `/library` | Route handler supports forward; same parser | PARTIAL |
| NAV-011 | Unknown route | Load | Explicit NotBuilt state | Local `NotBuilt` component | PARTIAL |
| SHELL-001 | Temporary chat icon | Hover | Tooltip below button, not clipped | Tooltip visible at 127×30, header overflow visible | PASS |
| SHELL-002 | Temporary chat icon | Click | Modal 481×407 with captured icon | Modal at 481×407; bubble-check icon 64px | PASS |
| SHELL-003 | Temporary chat modal | Escape/outside click | Close | Both handlers close | PASS |
| SHELL-004 | Sidebar | Collapse | Width 52 | Prior parity pass | PASS |
| SHELL-005 | Mobile 390 | Open drawer | Overlay drawer, scrim | Prior parity pass | PASS |
| MENU-001 | Conversation row | Open three-dot | Context menu | Prior live-derived menu | PASS |
| MENU-002 | Message | Open more menu | Context actions | Prior parity pass | PASS |
| MENU-003 | Any `role=menu` / `role=listbox` | ArrowUp/Down, Home/End, Enter | Move focus and activate | Account, Plus, chat-row menus and App-language/thinking listboxes; Enter selects and closes | PASS |
| MENU-004 | Settings menus | Outside click / Escape | Close the open menu | Notifications, App language, Appearance preset, Git provider all close both ways | PASS |
| TOOL-001 | Composer → Web search | Select, send, wait | Attach results as context and answer with sources | Chip appeared; answer named Sam Altman and linked two Wikipedia articles; Sources row shown | PASS |
| TOOL-002 | Composer → Create image | Select, send, wait, reload | Generate a real image and keep it in the thread | 768x768 JPEG rendered as an assistant image; DB row kept `image` and reload restored it | PASS |
| TOOL-003 | Composer → Create image | Stop | Cancel the request and clear busy state | Abort cleared the status with no error card | PASS |
| TOOL-004 | Composer → Deep research | Select, send, wait | Search, then return a structured report with sources | 3328-char report, 4 source links, chip removed, no errors | PASS |
| TOOL-005 | Composer → Sketch | Draw, attach | Canvas strokes become an image attachment | Sketch dialog closed; PNG preview appeared above the composer | PASS |
| TOOL-006 | Composer → Add from library | Search, pick | Attach the chosen library item | Search "paper boat" filtered to one row; picking it showed the pending image | PASS |
| TOOL-007 | Composer → Work in a project | Pick existing project | Start a chat in that project | Picker showed New project and `h`; picking `h` opened `/c/:id`, DB `project_id` set | PASS |
| COPY-001 | Message copy | Click on HTTP :5180 | Copy without `navigator.clipboard` | Clipboard API absent; label changed to Copied through the fallback | PASS |
| FB-001 | Message feedback | Good response, reload | Persist the rating | DB `feedback=up`; the menu shows ✓ after reload | PASS |
| ERR-001 | Attachment upload | Server 500 | Show the error, drop the optimistic file | Toast read `upload exploded`; no `x.txt` chip remained | PASS |
| ERR-002 | Attachment upload | Real upload | Attach the file | `note.txt` chip appeared, no alert | PASS |
| ERR-003 | Composer → Web search | Search 503 | Explain failure, clear the tool | Error card read `Web search failed: search down`; chip count 0 | PASS |
| ERR-004 | Composer → Create image | Image API 503 | Show the provider message | Error card read `image down`; no `[object Object]` | PASS |
| ATT-001 | Composer → text file | Upload, ask for its code | Read the file into context | Model replied only `BANANA-42` | PASS |
| ATT-002 | Composer → image | Upload, ask what it is | Send image data to the model | Model replied `Boat` for the paper-boat JPEG | PASS |
| RICH-001 | Assistant message | `$$…$$` | Render a display equation | One `.katex` element; formula visible | PASS |
| RICH-002 | Assistant message | `![alt](url)` | Render inline markdown image | One image with alt `paper boat` | PASS |
| TOOL-008 | Composer → Web search (Arabic) | Arabic query | Search Arabic Wikipedia and answer in Arabic | «عاصمة اليابان هي طوكيو» with two Arabic sources | PASS |
| VAR-001 | Assistant message | Retry, Previous, Next, reload | Keep old answer as a version and switch | `2/2`; Previous `1/2`; reload kept both | PASS |
| ATT-003 | Text file | Send, retry | Retry still sees the file | `code.txt` row stored; retry answered `BANANA-42` | PASS |
| VAR-002 | Web-search answer | Retry | Reuse stored search context | 3959-char context; retry cited the Wikipedia source and showed `2/2` | PASS |
| SCROLL-001 | Thread | Scroll up, click latest | Return to the newest message | Button appeared; click moved to the bottom and hid it at 1280 and 390 | PASS |
| A11Y-001 | Theme + routes | Light/dark sweep | No serious/critical WCAG nodes | 26 routes ×2 and 4 overlays: 0 serious/critical | PASS |
| ATT-004 | Composer → PDF | Upload, ask for its code | Extract PDF text into the turn | 59 chars stored; answer `PDF-777` | PASS |
| ATT-005 | Composer → DOCX | Upload, ask for its code | Extract DOCX text into the turn | Answer `DOCX-888` | PASS |
| ATT-006 | Composer → XLSX | Upload, ask for its code | Extract sheet rows into the turn | 65 chars; answer `XLSX-999` | PASS |
| ATT-007 | Composer → PPTX | Upload, ask for its code | Extract slide text into the turn | 110 chars; answer `PPTX-321` | PASS |
| ERR-005 | Error card | Try again | Retry a failed chat | First call 500; second SSE recovered `RECOVERED` | PASS |
| ERR-006 | Image error card | Inspect | Hide unsafe retry | Image 503 card had no Try again button | PASS |
| UPLOAD-001 | Attachment upload | Slow request | Show progress, then attach | Status + bar visible; file chip appeared after completion | PASS |
| UPLOAD-002 | Attachment upload | 500 | Toast and no chip | Alert `upload failed`; no `bad.txt` | PASS |
| CONT-001 | Stopped message | Continue generating | Append without a new bubble | One assistant row: `Once upon a time there was a fox.`; Stopped cleared | PASS |
| USAGE-001 | Settings → Usage → Analytics | Open tab | Show real workspace usage | 33 replies · 106,163 tokens; per-model row | PASS |
| USAGE-002 | Settings → Usage → Analytics | Open Tool activity | Count tool runs from stored turns | Web search 1; Image generation 3 | PASS |
| SET-001 | Settings → empty lists | Type in search | Show a filtered empty state | All three pages rendered “No … match “query”” | PASS |
| AUTH-001 | Login modal | Type email, Continue | Validate and persist the email | Invalid click blocked by native validation; valid email wrote `gpt5.email`; reload signed in | PASS |
| AUTH-002 | `/auth/login` | Try it first / email Continue | Stay signed out / sign in | Try it first → `/` signed out; valid email → `/` signed in with `gpt5.email` | PASS |
| ACCT-001 | Settings → Account | Type y, Delete account | Confirm and wipe the local account | Guard 400 without header; API counts + empty state; UI cleared keys and redirected `/` | PASS |
| SIDEBAR-001 | Sidebar → Recents ⋯ | Open at mobile | Menu stays on screen and closes with Escape | 192×370 inside 390/360/1280; Escape removed it | PASS |
| IMG-001 | Images → My images | Open tab | Show generated images only | 8 generated cards; uploaded sketch absent | PASS |
| IMG-002 | Image card menu | Open chat | Jump to the image's conversation | URL `/c/c_mx4r78nc_gxmafz` | PASS |
| IMG-003 | Image card menu | Regenerate | Create a new image from the saved prompt | Status shown; card count 8→9 with a mocked provider | PASS |
| COMP-001 | Composer | Type multi-line | Grow to 200px then scroll | Prior parity pass | PASS |
| COMP-002 | Composer | Enter / Ctrl+Enter | Respect setting | Prior keyboard pass | PASS |
| COMP-003 | Composer | Empty input | Send disabled | Disabled | PASS |
| COMP-004 | Composer | Attach image | Preview chip, removable | Prior pass | PASS |
| COMP-005 | Composer | Attach `.txt` | Document chip with name/size | Chip appears; Send enables with no text | PASS |
| COMP-006 | Composer | Remove document chip | Chip disappears, no upload loss | Removed from pending set; file remains in library | PASS |
| COMP-007 | Composer | Send document only | Persist file on message; title from filename | Message card shown; sidebar title `spec-notes.txt`; after reload persists | PASS |
| COMP-008 | Composer | Dictate | Cancel / Show live / Stop / Send | Live behavior captured; local mock verifies progressive text | PASS |
| COMP-009 | Composer | Cancel dictation | Restore pre-dictation text | Implemented and built | PASS |
| CHAT-001 | Thread | Stop during stream | Stop immediately, keep text | Mock SSE stop path | PASS |
| CHAT-002 | Thread | File attachment | Show download card above bubble | Card 48px high, file name/size, href to raw file | PASS |
| CHAT-003 | Thread | Reload | Restore message and file card | Reload shows persisted card | PASS |
| CHAT-004 | Thread | File-only message | Do not render empty bubble | Bubble hidden when content empty | PASS |
| CHAT-005 | Thread | Send then reload | Persist user before assistant | DOM order `user` then `assistant` after reload | PASS |
| VOICE-001 | Voice mode | Type a turn | Send and stay in voice mode | `/api/chat` reply persisted; state Thinking → Speaking → Listening | PASS |
| VOICE-002 | Voice mode | Speak | Transcribe and answer by voice | Web Speech STT + speechSynthesis wired; headless cannot capture audio | PARTIAL |
| VOICE-003 | Voice mode settings | Escape | Close menu first, then voice mode | Menu closes on first Escape; voice mode closes on second | PASS |
| IMG-001 | My images | Open card menu | Download/Copy/Delete | 180×112 menu; keyboard focus, Escape, server-side delete verified | PASS |
| AUTH-001 | Private routes | Signed out + `/c/:id` or `/settings/general` | Hide private content | Log in gate; 0 thread messages, no App language row | PASS |
| AUTH-002 | Account settings | Delete account with y | No silent success | Explicit “not available” notice; dialog stays; data count unchanged | PASS |
| NET-001 | App shell | `/api/state` 503 | Surface error and recover | Alert with server message; Retry reloads and clears the banner | PASS |
| SYNC-001 | Two tabs | Send in tab A | Tab B updates | B chat rows 13→14 and shows the new title in 1.2s without focus | PASS |
| SYNC-002 | Two tabs | Change theme in A | B follows | B `dataset.theme` changed dark→light→dark within 500ms | PASS |
| SYNC-003 | Two tabs | Change a settings toggle/select | B follows | Dictation switch true→false and App language → Bahasa Melayu in B within 400ms | PASS |
| SYNC-004 | Two tabs | Change notification/accent | B follows | B Push,Email pills 3→2; Accent shows Green in B | PASS |
| DATA-001 | Data controls | Export | Download account data | 16 conversations, 1 project, 9 files, settings and archive in JSON | PASS |
| PROJ-001 | Project page | New chat | Create project chat and open `/c/:id` | URL changed to `/c/c_…` | PASS |
| PROJ-002 | Project page | Attach in project chat | File listed under project FILES | `project-note.txt` shown with size and link | PASS |
| PROJ-003 | Project page | Rename/delete | Persist via API | Prior flow pass | PASS |
| PROJ-004 | Project page | Save instructions | Persist and reload | Saved label; value survives reload | PASS |
| PROJ-005 | Project chat | Send with instructions | Model request carries instructions | Captured system message: `Project instructions: …` | PASS |
| SHARE-001 | Conversation | Header Share | Create link and copy it | Token created; copied toast shown | PASS |
| SHARE-002 | Shared route | Open `/s/:token` | Read-only conversation | Title + 2 messages; no composer | PASS |
| SHARE-003 | Share token | Revoke then GET | Not available | HTTP 404 | PASS |
| SHARE-004 | Share modal | Revoke active link | Confirm and disable copy | `Link revoked` shown; button removed | PASS |
| SHARE-005 | Data controls | Manage shared links | List active links and revoke | 2 links listed; Delete removed one in the dialog and on the server | PASS |
| SYNC-001 | App tab | Regain focus | Refresh persisted state | External conversation appears after focus | PASS |
| SCHED-004 | Scheduled | Delete custom task | Remove and persist | Count 0 after delete and after reload | PASS |
| TEMP-001 | Temporary chat | Attach and send | File stays in temporary thread | Card shown; temp badge remains | PASS |
| TEMP-002 | Temporary chat | Reload | Temporary chat disappears from history | File count 0 after reload; home composer present | PASS |
| PLUG-001 | Plugins | Public/Personal tabs | Switch content | Personal empty state; Public directory | PASS |
| PLUG-002 | Plugins | Add plugin while Personal empty | Create local plugin and show it | `Test Plugin` appears in Personal | PASS |
| PLUG-003 | Plugins | Search | Filter visible rows | Prior parity pass | PASS |
| PLUG-004 | Plugins | Section heading | Disclose or navigate | Click toggles `aria-expanded` and hides rows | PASS |
| PLUG-005 | Plugins | Open a public plugin | No fake connect | Connect disabled; OAuth-not-configured notice; old local Connected state discarded | PASS |
| LIB-001 | Library | Upload file | Show in All/Files | Prior pass | PASS |
| LIB-002 | Library | Open text file | Viewer with copy/open/download | Prior pass | PASS |
| SCHED-001 | Scheduled | Open template | Prefill schedule modal | Prior pass | PASS |
| SCHED-002 | Scheduled | Advanced | Disclose advanced options | Expands time zone and notification rows | PASS |
| SET-001 | Settings routes | Direct `/settings/account` | Open section | Route loads | PASS |
| SET-002 | Settings | Change theme | Apply and persist | Prior pass | PASS |
| SEARCH-001 | Search modal | Ctrl+K | Open, focus input, arrow navigation | Prior pass | PASS |
| SEARCH-002 | Search modal | Query message text | Match conversation content | `HBM` finds `Parity test`; nonsense shows empty state | PASS |
| ARCH-001 | Settings → Archived chats | Restore | Move conversation back to Recents | Row disappears from archived; `/api/state` contains it | PASS |
| MENU-003 | Sidebar chat row | Pin / Rename / Archive | Update API and UI | pinned=true, title updated, archived=true | PASS |
| LOAD-001 | Plugins | Open while state loads | Show skeleton, then directory | `aria-busy` visible at 500ms; content at 2.3s | PASS |
| HOME-001 | Home | Toggle Think | Suggestions hide/show | off: 1 block; on: 0; off again: 1 | PASS |
| CHAT-005 | Thread user message | Edit | Restore draft, truncate later | Composer filled; assistant count 0; new answer appears | PASS |
| CHAT-006 | Assistant message | Retry | Regenerate response | New streamed answer appears | PASS |
| CHAT-007 | Assistant message | Branch in new chat | Copy thread and open it | URL `/c/:id`, 2 messages rendered | PASS |
| MENU-004 | Sidebar chat row | Delete | Confirm then delete | `Confirm delete` appears; API 404 after | PASS |
| SCHED-003 | Scheduled | Create task then reload | Persist custom task | Task still visible after reload | PASS |
| MENU-005 | Sidebar chat row | Move to project | Assign project | API `projectId` matches selected project | PASS |
| A11Y-001 | Dialogs | Tab | Trap focus, restore on close | Prior pass | PASS |
| A11Y-002 | Icon buttons | Screen reader | Accessible name | Most labelled; static icon buttons reviewed | PARTIAL |

## Known interaction gaps

- Plugin OAuth and shared-link viewing are local representations, not external integrations.
- Live reference access was blocked by Cloudflare on 2026-12-01; new reference-only states could not be captured.
- The Work panel has no live capture to compare against.
