# Thread parity — `/c/:id`

Reference: existing ChatGPT conversation · Target: `/c/parity_test` fixture
2026-11-30 · Chromium/CDP · 950×955 · dark theme

## Geometry

| Anchor | Reference | Target | Delta |
|---|---:|---:|---:|
| Composer surface | 640×52 at (276,879) | 640×52 at (275,879) | 1px x |
| Message column | 640 | 640 | 0 |
| Disclaimer above composer | visible | visible | 0 |
| Mobile composer | 358×87 at (16,733) | 358×86 at (16,734) | 1px |

## Behavior / fidelity checks

| Check | Result |
|---|---|
| Arabic assistant text direction | PASS — `dir=rtl`, right-aligned |
| Code block inside RTL | PASS — forced LTR, left-aligned |
| Code language labels | PASS — JavaScript/TypeScript/Python/Bash/HTML/CSS/JSON/SQL/C/C++/C#/Go/Rust/Java |
| Copy code | PASS — clipboard + check confirmation |
| Word wrap toggle | PASS |
| Message actions | PASS — copy, feedback, read aloud, share, more |
| Table cells bidi | PASS — `dir=auto` on th/td, LTR values keep order |
| Code block Run | Removed — no evidence in the reference; was an invented control |
| Send-message setting | PASS — Enter vs Ctrl+Enter read at keydown |

## Remaining

- Model streaming is verified at the client/protocol level but the configured provider key is expired; live generation cannot be compared.
- User-message copy/edit actions are implemented on hover; edit restores the draft and removes later messages.
