# curser-project

A small full-stack **Live Markdown Preview** demo used as the reference
application for the Cloud Agent development environment.

Type Markdown on the left and see rendered HTML on the right. Documents are
persisted to a local JSON file so edits survive server restarts.

- **Backend:** Node.js HTTP API (zero npm dependencies)
- **Frontend:** dependency-free split-pane UI (HTML/CSS/JS)
- **Storage:** document persisted to `data/document.json`
- **Tests:** Node.js built-in test runner (`node --test`)

## Requirements

- Node.js >= 20

## Getting started

```bash
npm install       # no external packages; keeps the lock/workspace consistent
npm start         # start the server on http://localhost:3000
npm test          # run the automated test suite
```

Then open <http://localhost:3000> in your browser.

## API

| Method | Path             | Description                                      |
| ------ | ---------------- | ------------------------------------------------ |
| GET    | `/api/health`    | Health check                                     |
| GET    | `/api/document`  | Load the saved markdown document                 |
| PUT    | `/api/document`  | Save markdown (`{ "content": "..." }`)           |
| POST   | `/api/render`    | Render markdown to HTML (`{ "markdown": "..." }`) |

## Configuration

| Env var     | Default                 | Description                |
| ----------- | ----------------------- | -------------------------- |
| `PORT`      | `3000`                  | Port the server listens on |
| `HOST`      | `0.0.0.0`               | Host/interface to bind     |
| `DATA_FILE` | `data/document.json`    | JSON file used for storage |
