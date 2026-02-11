# UCI-LLM Web UI

A production-quality ChatGPT-like web UI for document analysis powered by Nemotron.

**Logo:** Place `logo.png` in `web/public/` to display the UCI-LLM branding in the sidebar.

## Features

- **Chat interface**: Left sidebar (conversations, New chat, settings), main chat thread, composer with file upload
- **File upload**: Drag-and-drop or paperclip picker. Supports: `.pdf`, `.csv`, `.xlsx`, `.docx`, `.txt`, `.md`, `.json`, `.png`, `.jpg`
- **File chips**: Attached files shown as removable chips with preview (CSV/XLSX: first 10 rows)
- **Quick actions**: Summarize, Extract key risks, Compare versions, Draft response email
- **Streaming**: Falls back to non-streaming if backend does not support SSE
- **Dark/light mode**: Toggle in sidebar
- **Responsive layout**: Clean, minimal design

## Run

```bash
# Install dependencies
npm install

# Start dev server (default: http://localhost:5173)
npm run dev
```

## Point to Backend

The app proxies `/api` to `http://localhost:8000` by default (see `vite.config.ts`).

To use a different backend:

1. Create `.env` with:
   ```
   VITE_API_BASE_URL=https://your-api.example.com
   ```

2. Or set the variable when building:
   ```
   VITE_API_BASE_URL=https://api.example.com npm run build
   ```

## Backend API

The UI expects these endpoints (current UCI-LLM backend implements them):

- `POST /upload` – multipart file upload, returns `{ doc_id, filename }`
- `POST /summarize` – JSON `{ doc_id? }` or `{ content? }`, returns `{ summary }`
- `POST /analyze` – JSON `{ doc_id? }` or `{ content? }`, returns `{ analysis }`
- `GET /documents` – list uploaded documents

## Streaming

The API client is prepared for streaming (`POST /api/chat/:chatId/message/stream` with SSE). If your backend supports it, implement that endpoint and the client will use it. Otherwise, the app uses non-streaming requests via `/summarize` and `/analyze`.

## Assumptions

- Backend runs on port 8000 (or set via proxy / VITE_API_BASE_URL)
- Nemotron LLM server (llama.cpp) runs on port 30000
- Supported upload formats: csv, xlsx, pdf, docx, txt, md, json; images (png, jpg) accepted by UI but may require backend support

## Extensions

- **Ctrl/Cmd+K**: Placeholder for search chats (keybinding wired, modal not implemented)
- **Right uploads panel**: Toggle via "Show uploads" in sidebar
- **Settings**: API URL display; extend for more options
