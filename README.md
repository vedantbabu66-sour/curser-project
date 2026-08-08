# curser-project

A small full-stack **Todo** application used to exercise the Cloud Agent
development environment end to end.

- **`server/`** — Express + TypeScript REST API (`/api/todos`) backed by an
  in-memory store. Tested with Vitest + Supertest.
- **`client/`** — Vite + React + TypeScript single-page UI that talks to the API
  through Vite's dev proxy.

The repository uses **npm workspaces**, so a single `npm install` at the root
sets up both packages.

## Prerequisites

- Node.js 22+
- npm 10+

## Getting started

```bash
npm install        # install all workspace dependencies
npm run dev        # start API (:3001) and client (:5173) together
```

Then open http://localhost:5173.

## Common commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run the API and client dev servers concurrently |
| `npm run dev:server` | Run only the API (port `3001`) |
| `npm run dev:client` | Run only the client (port `5173`) |
| `npm run build` | Type-check and build both packages |
| `npm test` | Run the server test suite (Vitest) |
| `npm run typecheck` | Type-check both packages |
| `npm run lint` | Lint the whole repository (ESLint) |

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/todos` | List todos |
| `POST` | `/api/todos` | Create a todo (`{ "title": "..." }`) |
| `PATCH` | `/api/todos/:id` | Toggle completion |
| `DELETE` | `/api/todos/:id` | Delete a todo |
