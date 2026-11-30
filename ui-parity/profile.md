# Profile parity — `/u/:handle`

Reference: `https://chatgpt.com/u/asddsawdwf`
Target: `http://100.80.248.51:5180/u/asddsawdwf`
Captured: 2026-11-30 · Chromium/CDP · CSS viewport 950×955 · dark theme

## Measured anchors

| Anchor | Reference | Target | Delta |
|---|---:|---:|---:|
| Showcase heading y | 476 | 476 | 0 |
| Token activity heading y | 812 | 812 | 0 |
| Top plugins heading y | 1002 | 1001 | 1 |
| Insights heading y | 1172 | 1171 | 1 |
| Content width | 660 | 660 | 0 |
| Showcase card | 660×240 | 660×240 | 0 |
| Stats container | 660×124 | 660×124 | 0 |
| Token grid | 53×7 dots | 53×7 dots | 0 |

## Matrix (in-scope dimensions)

| ID | Dimension | Status | Evidence |
|---|---|---|---|
| 01 | Typography | PASS | Name 24/30 600, handle 16/24, headings 20/24 600 |
| 02 | Colors | PASS | Dark tokens; avatar `rgb(25,184,160)`; muted text |
| 03 | Icons | PASS | Edit/Private/Share Lucide 16; tab buttons |
| 04 | Spacing | PASS | Section anchors within 1 CSS px |
| 05 | Dimensions | PASS | 660 width; 240 showcase; 112 avatar |
| 06 | Radius | PASS | 16 cards / 999 avatar and pills |
| 10 | Layout | PASS | 660 content column centered in app content |
| 17 | Hover | PASS | Toolbar/tab hover states |
| 19 | Focus | PASS | Native buttons preserve focus ring |
| 25 | Keyboard | PASS | Tabs are native buttons |
| 30 | Empty | PASS | `No plugins used yet · Browse` |
| 33 | Overlays | PASS | Share/Edit/Private toolbar present as reference |
| 34 | Theming | PASS | Uses theme CSS variables |
| 37 | Routing | PASS | `/u/asddsawdwf`; `/profile` canonicalizes to `/u/...` |
| 40 | Flows | PASS | Daily/Weekly/Cumulative change chart pattern and labels |

## Known limitations

- Weekly/Cumulative values are deterministic local fixtures; the reference’s real token data is not available to the clone.
- Dynamic recording counts and live profile data are not fabricated.
