# Gallery pages parity — Images / Scheduled / Library / Plugins / Search

Reference captures: 2026-11-30 · Chromium/CDP · 950×955 · dark theme

## Anchors

| Page | Anchor | Reference | Target | Delta |
|---|---|---|---:|---:|
| Images | Heading | 261,28 643×36 | 262,28 666×36 | 1px |
| Images | First card | 262,128 132×160 | 262,130 126×158 | 2px / 6px width |
| Images | Sidebar | 240 | 240 | 0 |
| Scheduled | Heading | 261,28 559×36 | 261,28 122×36 | 0 (text width auto) |
| Scheduled | First card | 272,313 316×153 | 272,314 316×153 | 1px |
| Library | Heading | 288,32 | 288,31 | 1px |
| Library | Tabs y | 142 | 142 | 0 |
| Plugins | Heading | 261,80 643×36 | 261,80 660×36 | 0 / auto width |
| Plugins | Search input | 298,177 | 294,171 | 4–6px |
| Plugins | Public tab | 273,237 72×36 | 273,236 72×36 | 1px |
| Plugins | Popular heading | 273,333 | 273,333 | 0 |
| Search | Modal | 115,220 720×460 | 115,220 720×460 | 0 |
| Search | Input | 140,241 642×24 | 139,240 640×24 | 1px |

## Fixes verified

| Check | Result |
|---|---|
| Sidebar remains expanded on gallery pages | PASS |
| Images 5-column grid | PASS |
| Scheduled two-column 316px cards | PASS |
| Scheduled search row below heading | PASS |
| Library title/search/tabs rows | PASS |
| Plugins heading/search/padding | PASS |
| Plugins settings gear icon | PASS |
| Plugin categories | PASS — 19 sections, 114 rows |
| Search modal keyboard navigation | PASS |
| Search modal no first-row preselection | PASS |

## Remaining

- Library and Plugins reference captures were in a loading/skeleton state; loaded rows are dynamic account data.
- Close-button and card-level hover variants are not pixel-diffed.
