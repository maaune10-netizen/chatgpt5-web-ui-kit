# Known Gaps

Last reviewed: 2026-12-01.

## External / blocked

| ID | Gap | Why it is blocked | Current behavior |
|---|---|---|---|
| GAP-001 | Live reference comparison | CDP-controlled browser met Cloudflare “Just a moment…” on 2026-12-01 | Uses stored 2026-11-30 captures; no new live measurements claimed |
| GAP-002 | Live model streaming | No successful live provider comparison this pass | Client SSE path tested with a controlled stream |
| GAP-003 | Image generation | No authorized image provider | Gallery and viewer work; generation is not claimed |
| GAP-004 | Realtime voice / TTS | No authorized realtime provider | Browser STT dictation and voice mode send/TTS are wired in a secure context (HTTPS); HTTP shows a secure-page link. Realtime audio is still not claimed |
| GAP-005 | Plugin OAuth | No provider authorization flow | Public directory works; Connect is disabled with an OAuth-not-configured notice, and legacy local Connected flags are discarded |

## Unfinished / partial

| ID | Gap | Current state | Next action |
|---|---|---|---|
| GAP-010 | Plugins loading skeleton | Library skeleton exists; live Plugins skeleton not captured | Capture the reference loading state, then reproduce |
| GAP-011 | Settings controls | 23 settings pages captured; some controls are visual or local-only | Audit each section against the capture and wire or disable explicitly |
| GAP-013 | Cross-tab settings | Conversations, theme, account, Toggle/SelectPill, notifications, appearance, voice shortcut, Git provider, and cookie toggles sync | Add assertions for custom instruction drafts, pet, keyboard remap, and sidebar width |
| GAP-014 | Branching / regenerate | Inline edit preserves until send then truncates; Retry regenerates; Branch in new chat copies messages | Add fixtures for variant counters / branch switching if reference shows them |
| GAP-015 | File previews | Text, image, PDF, audio, video, unknown fallback exist | Re-check uncommon MIME types and large files |
| GAP-016 | Voice settings | Some advanced voice settings are local | Verify against captured states or label limitations |
| GAP-017 | Accessibility | 0 unnamed controls across 9 routes; custom dialogs trap/restore focus; chat menu has menuitem roles | Run a full screen-reader and contrast audit |
| GAP-018 | Account deletion | No account provider or deletion backend | UI explains the limitation and leaves data intact | Implement an authorized account-deletion flow |
| GAP-018 | Work panel | `WorkDialog` has no live reference capture | Capture the live panel before claiming parity |
| GAP-019 | Plugin section disclosure | Now expands/collapses; exact live transition unknown | Compare timing and chevron behavior when reference is available |
| GAP-020 | Scheduled Advanced | Now expands time zone/notification rows; values are local | Verify live options and bring them into task creation |

## Deliberate limitations

- Account-specific conversation titles and profile data differ by design.
- Local authentication is not a real identity provider.
- The application never claims to be ChatGPT or OpenAI.
- No private tokens, cookies, conversation content, or credentials are stored in this repository.
