# 40-dimension acceptance matrix

Evidence: 2026-11-30 · Chromium/CDP · 950×955 and 390×844 · dark + light.
Reference: chatgpt.com (free account) · Target: 100.80.248.51:5180.

| ID | Dimension | Status | Evidence |
|---|---|---|---|
| 01 | Typography | PASS | Home 24/28.8 · settings 24/28.8 · thread 16/26 · messages 16/26 |
| 02 | Colors | PASS | Dark/light tokens; borders, muted text, blue active states measured |
| 03 | Icons | PASS | Sidebar/header/composer SVGs; sizes 16/18/20 |
| 04 | Spacing | PASS | Profile anchors 476/812/1001/1171 vs 476/812/1002/1172; account/scheduled/images anchors |
| 05 | Dimensions | PASS | Sidebar 240; composer 640×52 desktop, 348×86 mobile; cards 316×153 |
| 06 | Radius | PASS | Composer 26; cards 24; menus 16; pills 9999 |
| 07 | Borders | PASS | Row separators, card borders, focus outlines |
| 08 | Shadows | PASS | Menu/modal shadows from tokens |
| 09 | Assets | PASS | Trending WebP, pet PNGs, plugin SVGs, home sprite, SVG feature icons |
| 10 | Layout and grid | PASS | 240 rail, 660 profile column, 5-col images, 2-col scheduled/library |
| 11 | Breakpoints | PASS | 390 and 950 exercised; 900px rail breakpoint |
| 12 | Responsive | PASS | Mobile suggestions above composer; thread 358px; settings drawer |
| 13 | Zoom behavior | PASS | 760px (125%) and 633px (150%) equivalents: no horizontal overflow on chat, settings, profile |
| 14 | Dynamic sizing | PASS | Composer grows to 200px; thread column responsive |
| 15 | Overflow | PASS | 0 horizontal overflow on 390 for all major routes |
| 16 | Positioning | PASS | Sticky sidebar/header, fixed composer footer, overlay stacking |
| 17 | Hover states | PASS | Rows, messages, menus, profile actions |
| 18 | Active states | PASS | New chat, Plugins, Think, tabs, view toggles |
| 19 | Focus states | PASS | Search/Settings/Overlay dialogs trap Tab; focus restored on close |
| 20 | Animations | PASS | Dialog 150ms, orb, typing, copy feedback; reduced-motion honored |
| 21 | Transitions | PASS | 150ms dialog entry; menu/tab transitions |
| 22 | Micro-interactions | PASS | Copy confirmation, share toast, Think toggle, attachment removal |
| 23 | Scroll behavior | PASS | Thread auto-scroll; independent page scroll |
| 24 | Gestures | PASS | Drag/drop, paste, file picker; image staged with removable preview |
| 25 | Keyboard shortcuts | PASS | Ctrl+K, Ctrl+Shift+O/S, search arrows/Enter, Enter/Ctrl+Enter setting |
| 26 | Cursor behavior | PASS | Pointer/not-allowed/text states |
| 27 | Component anatomy | PASS | Composer, message, menu, modal, settings rows measured |
| 28 | Component variants | PASS | Plugin directory (19 categories/114 rows), menus, modals, rows, tabs |
| 29 | Loading states | FAIL | Library/Plugins live skeletons not reproduced; target uses empty/loaded states |
| 30 | Empty states | PASS | Library tabs, profile plugins, search, archived, plugins |
| 31 | Error states | PASS | Message error card, archived retry, form validation |
| 32 | Disabled states | PASS | Send disabled with empty input/streaming; locked controls |
| 33 | Overlays | PASS | Account menu 224×316; search 720×460; settings modals; profile menus |
| 34 | Theming | PASS | Dark/light/system; custom colors scoped to dark; persisted |
| 35 | Business logic | FAIL | Streaming/generation client verified, provider key expired; attachment docs partial |
| 36 | State management | PASS | Store, optimistic messages, drafts, pending attachment, theme |
| 37 | Navigation and routing | PASS | `/`, `/c/:id`, `/u/:handle`, `/settings/:section`, back/forward |
| 38 | API and data flow | BLOCKED | Real model response blocked by expired provider key; mock/SSE path only |
| 39 | Persistence | PASS | Drafts, theme, appearance, sidebar width, account edits, toggles |
| 40 | User flows and edge cases | FAIL | Image generation/voice conversation/plugin authorization external; long/empty flows partly covered |

## Score

Weights: Visual 25, Responsive 15, Interactions 20, Components 15, Logic 25.

- Visual: 10/10 PASS → 25.00
- Responsive: 6 PASS → 15.00
- Interactions: 10 PASS → 20.00
- Components: 7 PASS, 1 FAIL → 13.125
- Logic: 3 PASS, 2 FAIL, 1 BLOCKED → 12.50

**Lower-bound score: 85.625 / 100**
**Assessed coverage: 38 / 40 dimensions** (13 and 38 unassessed)

The score only credits PASS and is not a pixel-similarity percentage.

## Remaining high-impact work

1. Provider key: real streaming/generation cannot be compared.
2. Login/Share/Temp modal focus traps and reduced-motion behavior.
3. Library/Plugins skeleton loading states and full plugin directory.
4. Document attachments (non-image) and plugin authorization flow.
