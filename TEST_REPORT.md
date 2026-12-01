# Test Report

Date: 2026-12-01.
Target: `http://100.80.248.51:5180`.
Browser: Chromium 154 through Playwright/CDP.
Reference: authorized ChatGPT captures dated 2026-11-30. New live reference access was blocked by
Cloudflare and is not counted as tested.

## Commands run

| Command | Result |
|---|---|
| `npm run build` | PASS — `tsc -b && vite build` completed |
| `npm run lint` | PASS with warnings only — no new errors in changed files |
| Route matrix (Playwright) | PASS — 25 routes/viewport combinations, 0 horizontal overflow |
| Console sweep (6 routes) | PASS — no page errors or console errors |
| API attachment round-trip (`curl`) | PASS — file JSON stored on message, title from filename |
| UI file-only send (mock SSE) | PASS — chip, send, message card, reload persistence |
| Temporary chat attachment | PASS — card shown, chat absent after reload |
| Home layout (1280/950/390) | PASS — aside 340/240/259 drawer; composer 768×52, 640×52, 348; Free offer present; no console errors |
| URL hash | PASS — `/`, `/c/:id`, `/settings/general` stay clean; `#app`/`#design`/`#flow` removed on entering app; dev hashes preserved while open |
| Think suggestions | PASS — 3 suggestions before and after enabling Think |
| Dictation over HTTP | PASS — shows "Microphone needs a secure page (HTTPS)" and an Open secure page link |
| Dictation over HTTPS | PASS — `isSecureContext`, `webkitSpeechRecognition` present, composer enters listening state |
| Dictation controls | PASS — document-shaped live-transcription button removed; waveform/stop/send shown while dictating |
| Settings sidebar rhythm | PASS — rows 221×35 at x=6; labels 14px above rows; groups 28px; General at y=557 (capture 556) |
| Settings responsive | PASS — 360/390/768/950/1280; mobile drawer 240; overflow 0; no console errors |
| Composer control cluster | PASS — 950: Think 736–827, mic 831–867, orb 871–907 (capture 737/831/871), 8px inset; 390/768/1280 no overflow |
| Menu keyboard | PASS — Account/Plus/chat menus move focus; App language selects Bahasa Melayu; thinking menu selects Auto; search stays on its input |
| Chat menu keyboard | PASS — 7 main/3 project-submenu items exposed as menuitem; ArrowUp/Down/Home/End wrap; Escape returns from submenu then closes |
| Accessible names | PASS — 0 unnamed visible controls on /, account, keyboard, library, images, plugins, scheduled, voice, data-controls |
| Responsive overflow | PASS — 10 routes × 360/390/768/1024/1280/1440/1920; no horizontal overflow, no page errors |
| Dialog focus | PASS — temporary chat, image viewer, file viewer, and work dialog use aria-modal, focus inside, wrap Tab, Escape, and restore focus |
| File preview edges | PASS — 250 KB text renders with 200,000-char truncation notice; application/octet-stream shows explicit no-preview + Download |
| Secure dictation | PASS — tailnet HTTP :5180 redirects to HTTPS :8457; Dictate replaces the field with a 140-bar waveform + X/stop/send controls |
| Sidebar reference | PASS — 240px default; no Codex row or visible section chevrons, matching live 950/1440 captures |
| Mobile header | PASS — at 390px, Free offer sits at x=243 with the temporary-chat icon at x=346, matching live-mobile.png |
| Sidebar resize | PASS — drag 240→420, stored in localStorage; 600 clamps at 480; drag below 240 collapses to 52 |
| Temporary chat entry | PASS — ghost icon on the empty home; inside threads the account menu carries Temporary chat; active mode shows ghost + title; API omitted sent message |
| Cross-tab custom settings | PASS — custom instructions, pet, keyboard remap, and app sidebar width propagate to a second tab |
| Profile token tabs | PASS — daily/weekly/cumulative cells use different alpha values (0.16 → 0.46) and dated tooltips |
| Location control | PASS — HTTP shows “Location must be enabled from the HTTPS page”; success persists `settings:location` |
| Axe audit | PASS — 0 serious/critical violations across /, account, profile, keyboard, library, images, plugins, scheduled, data-controls |
| Scheduled Advanced | PASS — time zone select and notification toggle are saved on the created task (`tz: Europe/London`, `notify: false`) |
| Live model stream | PASS — `/api/chat` and the UI streamed `LIVE-CHECK-42` from `deepseek-v4.1-flash` with no console errors |
| Stop before tokens | PASS — immediate Stop renders only “Stopped”; the old “No response.” text is gone |
| Model browser | PASS — Settings → Model → Browse lists 32 entries; GLM-5.3-Flash saved and `/api/chat` returned GLM-OK |
| Voice header | PASS — Free offer appears beside Share/Settings; clicking it closes voice mode and opens Upgrade |
| Composer autogrow/draft | PASS — six lines grow the textarea to 156px; full draft survives reload |
| Arabic live reply | PASS — Arabic prompt returned “مرحبا”; assistant wrapper dir=rtl |
| Voice typed turn | PASS — typing in voice mode returned live “VOICE-OK” into the thread with no console errors |
| Voice states | PASS — fake mic reaches “Listening…”, mute toggles to “Unmute microphone”, X and Escape close the overlay |
| Composer plus menu | PASS — 9 items render; Escape closes the menu |
| Light theme | PASS — darker muted/dim/link/danger tokens; axe serious/critical cleared on home, account, and profile |
| Search titles | PASS — blank-title conversations are excluded; results render 12 named chats (empty button is the close control) |
| Menu dismissal | PASS — Notifications, App language, Appearance preset, and Git provider close on Escape and outside click |
| Voice mode send | PASS — typed turn stays open, sends to `/api/chat`, reply persists, state returns to Listening |
| Voice speech wiring | PARTIAL — Web Speech STT and `speechSynthesis` TTS are wired; real audio output and live transcription are not verifiable headless |
| Message order | PASS — mocked SSE + reload renders `user` then `assistant`; user message is awaited before generation |
| Voice Escape layering | PASS — Escape closes the orb settings menu first; a second Escape leaves voice mode |
| Notification preferences | PASS — Personalized tips Push/Email → Email; Email remains selected after reload |
| Images / My images | PASS — 6 stored images render; first opens the viewer with Download; Escape closes |
| My images actions | PASS — menu shows Download/Copy/Delete; ArrowDown focuses Download; Escape closes; Delete removed the test image from the server |
| Search keyboard scroll | PASS — after 10 ArrowDown presses, row 9 is at 630–680 inside list 284–680; scrollTop 145 |
| Shared links management | PASS — Manage lists active tokens; dialog Delete removed one and API list shrank; no console errors |
| Images/share responsive | PASS — My images (6 cards); Shared links with 2 links at 390: 366×800, bottom 822 < 844; 768/1280; overflow 0 |
| Route/console sweep | PASS — 8 routes × 7 widths (360–1920): 0 horizontal overflow, 0 console/page errors |
| Project attachment | PASS — file listed under project FILES |
| Project move/remove | PASS — Move to project → API projectId, survived reload; Move to another project → Remove → null |
| Project instructions | PASS — save/reload in project page; mock request includes a system message with the instructions |
| Share API | PASS — create token, GET returns conversation/messages, revoke returns 404 |
| Shared page | PASS — `/s/:token` renders title and 2 messages with no composer |
| Share copy | PASS — copy fallback shows the copied toast in plain HTTP |
| Plugin Personal tab | PASS — empty state, add custom plugin, appears in list |
| Plugin section disclosure | PASS — `aria-expanded` true/false, rows hide/show |
| Scheduled Advanced disclosure | PASS — expands time zone and notification rows |

## Route / overflow matrix

Widths: 360, 390, 768, 950, 1280.
Routes: `/`, `/library`, `/images`, `/scheduled`, `/plugins`.

| Width | Result |
|---|---|
| 360 | PASS — all routes render correct `h1`, overflow 0 |
| 390 | PASS — all routes render correct `h1`, overflow 0 |
| 768 | PASS — all routes render correct `h1`, overflow 0 |
| 950 | PASS — all routes render correct `h1`, overflow 0 |
| 1024 | PASS — all routes render correct `h1`, overflow 0 |
| 1280 | PASS — all routes render correct `h1`, overflow 0 |
| 1440 | PASS — all routes render correct `h1`, overflow 0 |
| 1920 | PASS — all routes render correct `h1`, overflow 0 |

Deep-link checks:

- `/library` → `h1 Library`
- `/images` → `h1 Images`
- `/scheduled` → `h1 Scheduled`
- `/plugins` → `h1 Plugins`
- `/project/:id` → project page
- `/c/:id` → existing thread
- Click Library → URL `/library`
- Back → URL `/`, composer visible

## Attachment tests

| Test | Steps | Result |
|---|---|---|
| Chip | Attach `spec-notes.txt` from home composer | Chip with name and size appears; Send enabled |
| File-only send | Click Send with no text | Conversation opens; file card above empty-bubble area; title `spec-notes.txt` |
| Reload | Reload `/c/:id` | File card still rendered from `messages.files` |
| Temporary | Temporary chat → attach → send | File card shown; after reload file count 0 |
| Project | Project → New chat → attach → send → open project | File listed under FILES with size and raw link |
| API | POST message with `files` JSON | GET conversation returns `files` array; title uses filename |

Test data (`spec-notes.txt`, `project-note.txt`, test conversation/project/file) was deleted after the
run.

## Interaction tests

| Test | Result |
|---|---|
| Temporary-chat tooltip at 200% delay | Visible 127×30 below button; header overflow computed `visible` |
| Temporary-chat modal | 481×407 at 950×955; capture-derived bubble-check icon |
| Public/Personal plugins | Personal empty state → Add plugin → custom plugin visible |
| Plugin OAuth guard | PASS — stored fake Connected state cleared; Gmail Connect disabled with explicit notice |
| Signed-out private routes | PASS — `/c/:id` and `/settings/general` show Log in gate; no thread/settings content; guest `/` still renders |
| Logout from thread | PASS — account menu Log out opens login modal; Escape leaves the gate with 0 messages and no answer text |
| Cross-tab sync | PASS — tab A send created a chat; tab B grew 13→14 rows and showed “cross tab check” within 1.2s without refocus |
| Cross-tab theme | PASS — switching Appearance to Light/Dark in tab A changed tab B dataset.theme to light/dark within 500ms |
| Cross-tab settings | PASS — Enable Dictation true→false and App language → Bahasa Melayu propagated to tab B within 400ms |
| Cross-tab custom settings | PASS — notification Push, Email pills in B dropped 3→2 after A; Accent Green propagated to B |
| Offline banner | PASS — `/api/state` 503 shows “Can’t reach the server. offline test”; Retry after recovery removes it |
| Data export | PASS — `chatgpt-export.json` has exportedAt/settings/conversations/archived/projects/files (16 chats, 1 project, 9 files) |
| Account deletion guard | PASS — typing y and clicking Delete account shows “not available… data was not deleted”; dialog stays; chats 16→16 |
| Plugin Popular heading | Click toggles `aria-expanded` and hides Gmail rows |
| Scheduled Advanced | Click expands time zone row |
| Console errors | `[]` across `/`, `/library`, `/images`, `/scheduled`, `/plugins`, `/settings/account` |
| Search message body | PASS — query `HBM` finds the parity conversation; nonsense query shows the empty state |
| Archived chats | PASS — archived conversation appears in Settings, Restore returns it to `/api/state` |
| Conversation menu | PASS — Pin, Rename and Archive update the API and UI |
| Plugins loading | PASS — delayed `/api/state` shows `aria-busy` skeleton, then content |
| Think suggestions | PASS — off: 1 suggestion block; on: 0; off again: 1 |
| Conversation delete | PASS — Delete asks for confirm, then API returns 404 |
| Scheduled persistence | PASS — created task survives reload via localStorage |
| Move to project | PASS — submenu lists projects; selection writes `projectId` |
| Share revoke | PASS — modal shows Revoke link, then Link revoked |
| Tab focus sync | PASS — conversation created in another request appears after focus |
| Scheduled delete | PASS — custom task disappears and stays gone after reload |
| Inline message edit | PASS — Edit opens a 576px textarea without deleting; Cancel/Escape preserves; Enter replaces content and truncates later messages via `?after=` (DB verified) |
| Retry / branch | PASS — Retry streams again; Branch opens `/c/:id` with copied messages |
| Image generation | PASS — typed prompt → status + Stop → 201 JPEG card in My images; abort cleared status; mocked 502 showed `provider down` and Try again |
| Web search tool | PASS — chip → prompt → Wikipedia context → answer cited `Removal of Sam Altman from OpenAI` and `OpenAI`; Sources row rendered |
| Create image tool | PASS — chip → prompt → 768x768 assistant image; DB kept `image`; reload rendered it; Stop cleared busy without error |
| Deep research tool | PASS — chip → prompt → 3328-char report, four Wikipedia source links, no console errors |
| Sketch pad | PASS — pointer strokes → Attach → PNG pending attachment; no console errors |
| Library picker | PASS — 16 rows, search filtered to one image, picking closed the dialog and attached it |
| Project picker | PASS — listed New project and `h`; picking `h` opened a new chat with `project_id` in SQLite |
| Clipboard fallback | PASS — `navigator.clipboard` undefined and `isSecureContext` false; Copy still showed Copied |
| Message feedback | PASS — Good response persisted `feedback=up`; reload showed the checkmark |
| Upload failure | PASS — mocked 500 showed the server message and removed the optimistic file; a real upload still attached |
| Search failure | PASS — mocked 503 showed `Web search failed: search down` and cleared the chip |
| Image failure | PASS — mocked 503 showed `image down` after fixing nested error parsing |
| Text attachment context | PASS — `secret.txt` content reached the model; it answered `BANANA-42` |
| Image attachment context | PASS — paper-boat JPEG reached the model; it answered `Boat` |
| LaTeX rendering | PASS — `$$x^2 + y^2 = z^2$$` produced one KaTeX block, no errors |
| Markdown image | PASS — seeded markdown image rendered with alt `paper boat` |
| Arabic web search | PASS — «ما هي عاصمة اليابان؟» answered Tokyo with Arabic Wikipedia sources |
| API smoke suite | PASS — 8 checks: health, models, search, account-delete guard, CRUD, feedback, variants; temp conversation deleted |
| Tool dialog focus | PASS — Library, Project, and Sketch each focused an inner button and closed on Escape |
| Markdown URL safety | PASS — `javascript:` link became `#`; HTTPS link remained; image sources are protocol-filtered |
| Cross-width sweep | PASS — 8 routes at 390 and 1280: 0 page errors, 0 horizontal overflow |
| Response variants | PASS — Retry produced 2 variants; Previous showed the old answer; reload kept 2/2 |
| Attachment retry context | PASS — text-file context persisted and a retry still answered `BANANA-42` |
| Search retry context | PASS — stored 3959 chars; retry cited Satya Nadella's Wikipedia page with 2 variants |
| Error persistence | PASS — mocked chat 500 stored the error text and variant index; test row cleared afterward |
| Scroll to latest | PASS — scrolling up showed the button; clicking it reached the bottom and hid the button at 1280 and 390 |
| Read aloud stop | PASS — stubbed speech engine: Read aloud became Stop reading, then restored |
| Theme boot | PASS — light theme applied before React; 50 ms after navigation the aside was `#fcfcfc` instead of flashing dark |
| Accessibility sweep | PASS — 26 routes ×2 themes + Library/Project/Sketch/viewer overlays: 0 serious/critical axe nodes |
| PDF extraction | PASS — generated PDF stored 59 chars of context; model answered `PDF-777` |
| DOCX extraction | PASS — generated DOCX reached the model; answer `DOCX-888` |
| XLSX extraction | PASS — generated workbook reached the model; answer `XLSX-999` |
| PPTX extraction | PASS — generated deck reached the model; answer `PPTX-321` |
| Error retry | PASS — mocked 500 showed Try again; second mocked SSE recovered `RECOVERED`; image errors hid the button |
| Upload progress | PASS — delayed upload showed the status/indeterminate bar, then attached; a 500 toast removed the chip |
| Continue after stop | PASS — seeded stopped row; continuation appended into the same message and cleared Stopped |
| Stopped label contrast | PASS — switched from dim #696969 to muted #cdcdcd in dark; 12px text now passes |
| Settings empty-state search | PASS — Passwords/Plugins/Code Review searches changed the empty text to “No … match …” |
| Login email | PASS — empty Continue stayed on `/auth/login` with `validity=false`; `page@example.com` stored and signed in |
| Account deletion | PASS — isolated API seeded 1/1/1/1; guard returned 400; confirmed delete returned counts and `/api/state` plus file read were empty. UI failure showed “Boom”; success cleared storage, set `signedIn=0`, and landed on `/` |
| Delete dialog responsive | PASS — width 328 at 360, 358 at 390, 520 at 768/1280; x stayed inside the viewport |
| Search modal responsive | PASS — 331×460 at 360×640, 331×448 at 360×480, 359×460 at 390, 720×460 at 1280; stayed inside |
| Temporary-chat modal responsive | PASS — 331×407 at 360, 359×407 at 390, 481×407 at 1280; top adjusted on short viewports |
| Library picker responsive | PASS — 331×448 at 360×480, 331×520 at 360×640, 359×520 at 390, 680×520 at 1280 |
| Login modal scrolling | PASS — at 360×480 the inner panel is 406px tall with 478px content; Continue scrolls into view, no horizontal overflow |
| Dialog accessible names | PASS — axe serious/critical 0 on the delete dialog and login overlay after adding `aria-labelledby`/`aria-label` |
| Axe shell + settings | PASS — 0 violations at every severity on 23 settings routes and 8 shell routes (light+dark); added the `main` landmark, a profile h1, a select name, and fixed NotBuilt contrast |
| Full login page | PASS — `/auth/login` at 1300/1280/390/360 light+dark: wordmark 94×22 at 30/26; buttons y212/278/344; Continue y533; Try it first y605; 0 axe; Try it first stayed signed out, valid email signed in |
| Document titles | PASS — `/` ChatGPT; `/images` Images; `/settings/account` Settings; `/auth/login` Log in; `/c/:id` conversation title |
| Seven viewport widths | PASS — `/`, `/settings/account`, `/images`, `/auth/login`, `/c/:id` at 360/390/768/1024/1280/1440/1920: no horizontal overflow; 768 recheck console clean |
| Recents menu clamp | PASS — 192×370 at 390→y248, 360→y202, 1280→y248; all inside the viewport; Escape closed it |
| Explore menu clamp | PASS — 172×56 at x210/180/239 on 390/360/1280; Escape closed it |
| Image card menu | PASS — 180×180 at 390/360/1280; Escape closed it; top clamp reserves 190px |
| Mixed RTL + long content | PASS — Arabic/English, table, 200-char code token, 80 repeated phrases at 360/390/1280/1920: page never overflowed; code block scrolled internally at 360/390 |
| Slow API / offline / retry | PASS — 2s `/api/state` delay kept the shell usable; abort showed the Retry banner; after unroute, Retry cleared it and loaded Recents |
| Offline state | PASS — route abort rendered “Can’t reach the server” with a working Retry |
| Project page a11y | PASS — added a project h1/name label, moved sections to h2, and used muted tokens; axe 0 at 1280 light+dark; title `name | ChatGPT` |
| Profile and chat a11y | PASS — profile avatar `#0f766e`, Browse uses `--c-link`, both pages gained h1s; axe 0 on `/u`, `/c/:id`, `/s/:token` at 1280 light+dark |
| Account modals theming | PASS — name/email/delete dialogs use `--c-modal`/`--c-active`; input has `aria-label`; axe 0 in light+dark |
| Nested settings a11y | PASS — security views (sessions/passkeys/PIN/history/sign-in/password), data-controls views, profile/billing/pets/parental/trusted/keyboard/personalization modals: axe 0 in light+dark |
| Account edit modal responsive | PASS — 328px at 360, 358 at 390, 520 at 768/1280; all inside |
| Dialog focus | PASS — account delete opens on the confirmation input and returns to Delete; account edit returns to Edit name; shared settings modal returns to Share profile |
| Initial dialog focus | PASS — New project focuses “Project name” and returns to New project; Add from library focuses “Search library” |
| Login modal focus | PASS — opening Log in put focus on “Email address”; the full page keeps normal document focus |
| Public pages responsive | PASS — `/u/:handle`, `/s/:token`, `/project/:id` at 360/390/768/1280: no horizontal overflow; each exposed one h1 |
| Nested views at 360 | PASS — Active sessions, passkeys, PIN, security history, sign-in, Manage, app access, Ads controls: no horizontal overflow |
| Usage analytics | PASS — Settings → Usage → Analytics showed 33 replies, 106,163 tokens, and per-model totals |
| Tool activity | PASS — Analytics showed Web search 1 run and Image generation 3 runs from stored turns |
| My images filter | PASS — generated=8, uploaded=6; My images showed 8 and excluded the sketch upload |
| Image menu | PASS — Open chat navigated to `/c/:id`; mocked Regenerate showed Creating image and added a card |

## Not tested / blocked

- Live ChatGPT page loading on 2026-12-01: blocked by Cloudflare “Just a moment…” in the
  CDP-controlled browser.
- Live model streaming against the upstream provider: not re-run; the UI test used a controlled SSE
  response.
- Image generation: works through the public Pollinations endpoint; provider watermark remains.
- OAuth plugin authorization: provider flow unavailable; Connect is disabled and explained.
- Realtime voice/TTS: external provider not connected.
- Automated multi-tab persistence.
- Full accessibility audit.

No claim is made that the 40-dimension matrix is fully PASS. See `PARITY_AUDIT.md` and
`KNOWN_GAPS.md`.
