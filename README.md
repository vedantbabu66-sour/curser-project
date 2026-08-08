# curser-project

A small full-stack **Notes** app used to demonstrate a working Cloud Agent development environment.

- **server/** — Express + TypeScript REST API with an in-memory notes store (`/api/notes`, `/api/health`).
- **client/** — Vite + React + TypeScript UI that lists, creates, and deletes notes.

The two packages are managed together with npm workspaces.

## Prerequisites

- Node.js >= 20 (Node 22 recommended)
- npm 10+

## Setup

```bash
npm ci        # or: npm install
```

## Development

Run both dev servers (in separate terminals or via the Cloud Agent terminals):

```bash
npm run dev:server   # API on http://localhost:3001
npm run dev:client   # UI on http://localhost:5173
```

The Vite dev server proxies `/api` requests to the API server, so open the UI at
http://localhost:5173 and it will talk to the backend automatically.

## Build & type-check

```bash
npm run build       # builds server (tsc) and client (vite build)
npm run typecheck   # type-checks all workspaces
```

## API

| Method | Path              | Description         |
| ------ | ----------------- | ------------------- |
| GET    | `/api/health`     | Health check        |
| GET    | `/api/notes`      | List notes          |
| POST   | `/api/notes`      | Create a note       |
| DELETE | `/api/notes/:id`  | Delete a note by id |
