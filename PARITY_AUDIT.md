# Parity Audit — 40 Dimensions

Reference: `chatgpt.com`, authorized free account, dark theme.
Target: `http://100.80.248.51:5180`.
Baseline captures: 2026-11-30. Latest target checks: 2026-12-01.

Live reference access on 2026-12-01 was blocked by a Cloudflare “Just a moment…” challenge in the
CDP-controlled browser. Measurements therefore use the stored 2026-11-30 captures; the new target
checks below are direct browser measurements.

| ID | Dimension | Status | Current evidence |
|---|---|---|---|
| 01 | Typography | PASS | 24/28.8 headings, 16/26 body, 16/26 messages from captured computed styles |
| 02 | Colors | PASS | Dark/light tokens; measured muted, border, active, and user-bubble colors |
| 03 | Icons | PASS | Captured SVG assets; sidebar 16/18/20; temporary-chat icon replaced from capture |
| 04 | Spacing | PASS | Profile and gallery anchors within 1–2 CSS px; settings nav rows 35px, group rhythm matches capture (General y=557 vs 556); composer controls 8px inset |
| 05 | Dimensions | PASS | Sidebar 240 (950/1280/1530), composer 768×52 (1280/1530) / 640×52 (950) / 348 mobile, cards 316×153 |
| 06 | Radius | PASS | Composer 26, cards 24, menus 16, pills 9999 |
| 07 | Borders | PASS | Captured row separators and focus outlines |
| 08 | Shadows | PASS | Menu/modal shadow tokens |
| 09 | Assets | PASS | Trending WebP, pet PNGs, plugin SVGs, sprite icons, captured app icons |
| 10 | Layout and grid | PASS | 240 rail at 950–1530; 768/640 content column; 660 profile column; 5-column images; 2-column scheduled/library |
| 11 | Breakpoints | PASS | Sidebar 240 desktop, 259 drawer below 768; 360, 390, 768, 950, 1024, 1280, 1440, 1530, 1920 route test: 0 horizontal overflow |
| 12 | Responsive and zoom | PASS | Prior 125%/150% equivalents; current 360–1920 direct-route test |
| 13 | Dynamic sizing | PASS | Composer grows to 200px; thread column remains responsive |
| 14 | Overflow | PASS | 0 horizontal overflow on all tested routes and widths |
| 15 | Positioning | PASS | Sticky sidebar/header, fixed composer, overlay stacking |
| 16 | Hover states | PASS | Rows, messages, menus, profile actions; temporary-chat tooltip no longer clipped |
| 17 | Active/pressed | PASS | New chat, Plugins, Think, tabs, view toggles |
| 18 | Focus states | PASS | Search/settings/dialog Tab handling and focus restoration; tool dialogs trapped and verified |
| 19 | Animations | PASS | Dialog 150ms, typing, orb, copy feedback; reduced motion honored |
| 20 | Transitions | PASS | Menu/tab/dialog transitions measured from prior pass |
| 21 | Micro-interactions | PASS | Copy confirmation, share toast, attachment removal, Think toggle |
| 22 | Scrolling | PASS | Thread auto-scroll and independent page scroll |
| 23 | Gestures | PASS | Drag/drop, paste, file picker, removals |
| 24 | Keyboard shortcuts | PASS | Ctrl+K, Ctrl+Shift+O/S, search arrows, send-mode key handling |
| 25 | Cursor behavior | PASS | Pointer/not-allowed/text states |
| 26 | Component anatomy | PASS | Composer, message, menu, modal, settings rows measured |
| 27 | Variants | PASS | Plugin directory, menus, modals, rows, tabs, attachment cards |
| 28 | Loading states | PARTIAL | Library skeleton implemented; plugin loading skeleton not reproduced from a capture |
| 29 | Empty states | PASS | Library tabs, profile plugins, search, archived, personal plugins |
| 30 | Error states | PASS | Message error card, archived retry, form validation |
| 31 | Disabled states | PASS | Send disabled on empty input/streaming; locked controls |
| 32 | Overlays | PASS | Account menu 224×316; search 720×460; settings modals; temporary-chat modal 481×407 |
| 33 | Theming | PASS | Pre-hydration theme boot removes the dark flash; light/dark axe sweep on 26 routes is clean |
| 34 | Business logic | PARTIAL | Attachments persist with extracted text; retries keep context and build variants; live model, Wikipedia search, and image generation run end to end |
| 35 | State management | PASS | Store, optimistic messages, drafts, pending attachments, theme |
| 36 | Navigation and routing | PASS | Deep links and Back/Forward fixed and tested 2026-12-01 |
| 37 | API and data flow | PASS | Live stream, multimodal images, and text/PDF/DOCX/XLSX/PPTX extraction reach the model through `/api/chat` |
| 38 | Persistence | PASS | Conversations, variants, feedback, attachment context, files, projects, library, drafts, settings |
| 39 | User flows | PARTIAL | Core routes, office attachments, variants, image generation, search, and deep research covered; OAuth and realtime voice remain external |
| 40 | Edge cases | PARTIAL | File-only sends, office extraction, context retry, variants, reloads, provider errors, and image abort covered |

## Summary

- PASS: 36
- PARTIAL: 4
- BLOCKED: 0
- FAIL: 0
- NOT TESTED: 0

No percentage score is claimed here. The previous weighted score in `ui-parity/matrix.md` is a
lower-bound estimate and is not a pixel-similarity metric. The current table records only what was
re-verified or explicitly carried forward from the 2026-11-30 evidence.

## Remaining high-impact work

1. Capture the live Plugins loading skeleton when reference access is available.
2. Verify OAuth plugin connection and shared-link pages end to end.
3. Connect a realtime voice provider; browser STT/TTS remains the fallback.
4. Re-check the new Scheduled Advanced and Plugins section disclosures against live behavior.
5. Add automated multi-tab persistence and cross-tab state assertions.
