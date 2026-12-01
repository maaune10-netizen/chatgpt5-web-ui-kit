# API Map

The browser talks only to the local API. The upstream model key stays on the server.

Base URL in production-like runs: `http://100.80.248.51:5180/api`
Direct API in this environment: `http://127.0.0.1:5199/api`

## Runtime

| Item | Value |
|---|---|
| Server | `server/api.mjs`, Node HTTP |
| Database | SQLite `data/gpt5.db` |
| Uploads | `data/files/` |
| UI | Vite build served by `uikit-web` |
| Model proxy | `/api/chat` → configured OpenAI-compatible upstream |
| Auth | Local UI gate only; the API itself has no user accounts |

The service is intended to run behind Tailscale or another trusted network. Do not expose it publicly
without adding real authentication and per-user isolation.

## Endpoint summary

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Service, DB and upstream status |
| GET | `/api/state` | Boot payload: non-temporary, non-archived conversations with messages, projects, files, model |
| GET | `/api/archived` | Archived conversations |
| GET | `/api/export` | Full export for inspection |
| DELETE | `/api/account` | Guarded local wipe (`x-confirm-delete: account`): projects, conversations, messages, files, shares, events |
| GET | `/api/events?limit=100` | Recent operation log, max 500 |
| GET | `/api/models` | Upstream model list |
| POST | `/api/chat` | SSE proxy to the model |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create a project (`id?`, `name`, `instructions?`) |
| PATCH | `/api/projects/:id` | Rename a project or update `instructions` |
| DELETE | `/api/projects/:id` | Delete a project; its conversations keep `projectId = null` |
| GET | `/api/conversations` | List conversations |
| POST | `/api/conversations` | Create conversation (`id?`, `title?`, `projectId?`, `temporary?`, `model?`) |
| GET | `/api/conversations/:id` | Conversation with messages |
| PATCH | `/api/conversations/:id` | Update `title`, `projectId`, `pinned`, `archived`, `temporary`, `model` |
| DELETE | `/api/conversations/:id` | Delete conversation and cascade messages |
| POST | `/api/conversations/:id/share` | Create a revocable share token |
| GET | `/api/shares` | List active share links with conversation titles |
| GET | `/api/shares/:token` | Read-only shared conversation |
| DELETE | `/api/shares/:token` | Revoke a share link |
| POST | `/api/conversations/:id/messages` | Create message (`role`, `content`, `reasoning?`, `citations?`, `image?`, `files?`, `model?`) |
| PATCH | `/api/conversations/:id/messages/:mid` | Update `content`, `reasoning`, `error`, `stopped`, `citations`, `usage` |
| DELETE | `/api/conversations/:id/messages/:mid` | Delete one message |
| DELETE | `/api/conversations/:id/messages?from=:mid` | Delete a message and everything after it |
| GET | `/api/files` | List uploaded files |
| POST | `/api/files?name=...&kind=image\|file` | Upload raw bytes; body is the file |
| GET | `/api/files/:id/raw` | Download original bytes with stored MIME type |
| DELETE | `/api/files/:id` | Delete file row and disk file |

## Core flows

### Send a message

1. UI optimistically appends the user message.
2. `POST /api/conversations/:id/messages` persists the message.
3. UI streams from `POST /api/chat` with `{ conversationId, model, messages, stream: true }`.
4. Deltas update the assistant message in memory.
5. Every ~400 ms the UI writes accumulated text through
   `PATCH /api/conversations/:id/messages/:mid`.
6. On finish/stop it writes the final content, usage, citations and `stopped` flag.

### Attach a file

1. UI uploads bytes to `POST /api/files?name=...&kind=...`.
2. Server stores `id`, `name`, `mime`, `size`, disk path and `kind`.
3. For images, the message stores `image` (the `/api/files/:id/raw` URL).
4. For documents, the message stores a `files` array of file records.
5. Reload reads the same records through `/api/state` and `/api/conversations/:id`.
6. A file-only message titles the conversation from the first filename.

### Share

1. `POST /api/conversations/:id/share` creates a token and returns `{ token, url }`.
2. `/s/:token` loads `GET /api/shares/:token` and renders messages without a composer.
3. `DELETE /api/shares/:token` revokes it; deleting the conversation cascades the link.
4. Share copy uses the Clipboard API with a textarea fallback for plain HTTP.

### Projects

- Conversations carry `projectId`; project pages read from `/api/state`.
- Project files are derived from message `files` in the project's conversations.
- Project instructions are stored on the project and sent as a separate system message on every chat in that project.

## Data model

```text
projects(id, name, instructions, created_at, updated_at)
conversations(id, title, project_id, pinned, temporary, archived, sort_order, model, created_at, updated_at)
messages(id, conversation_id, role, content, reasoning, usage, citations, error, stopped, image, files, model, created_at)
files(id, name, mime, size, path, kind, created_at)
shared_links(token, conversation_id, created_at)
events(id, at, kind, detail)
```

`messages.files` is JSON text containing the public file records. `citations` and `usage` are JSON
text. `files.path` is server-only and is never returned to the client.

## Error shape

```json
{ "error": { "message": "human-readable message" } }
```

Status codes: `400` empty upload, `404` missing row, `405` unsupported method, `413` upload too large,
`500` unexpected server error, upstream status for `/api/chat` failures.

## Contract rules

- Never send `files.path` or the upstream key to the browser.
- Client IDs are accepted for optimistic creation, but the server owns the canonical response.
- Conversation reads include messages; conversation list reads do not.
- `/api/state` excludes temporary and archived conversations.
- File downloads use the stored MIME type; no filename-based MIME guessing.
