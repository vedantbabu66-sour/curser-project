# curser-project

A small full-stack **Todo** application used to exercise the Cloud Agent
development environment end to end, plus **Pathfinder**, a browser integration
lab for verifying UI automation.

- **`server/`** — Express + TypeScript REST API (`/api/todos`) backed by an
  in-memory store. Tested with Vitest + Supertest.
- **`client/`** — Vite + React + TypeScript single-page UI that talks to the API
  through Vite's dev proxy.
- **`pathfinder/`** — zero-dependency Node.js browser integration lab with a
  predictable click/type/step trail. Tested with `node:test`.

The repository uses **npm workspaces**, so a single `npm install` at the root
sets up all packages.

## Prerequisites

- Node.js 22+
- npm 10+

## Getting started

```bash
npm install        # install all workspace dependencies
npm run dev        # start API (:3001) and client (:5173) together
```

Then open http://localhost:5173.

To run the browser integration lab instead:

```bash
npm run dev:pathfinder   # serves Pathfinder on :3000
```

Then open http://localhost:3000.

## Common commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run the API and client dev servers concurrently |
| `npm run dev:server` | Run only the API (port `3001`) |
| `npm run dev:client` | Run only the client (port `5173`) |
| `npm run dev:pathfinder` | Run only Pathfinder (port `3000`) |
| `npm run build` | Type-check and build the API and client |
| `npm test` | Run the server (Vitest) and Pathfinder (`node:test`) suites |
| `npm run test:server` | Run only the server test suite |
| `npm run test:pathfinder` | Run only the Pathfinder test suite |
| `npm run typecheck` | Type-check the API and client |
| `npm run lint` | Lint the whole repository (ESLint) |

## Todo API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/todos` | List todos |
| `POST` | `/api/todos` | Create a todo (`{ "title": "..." }`) |
| `PATCH` | `/api/todos/:id` | Toggle completion |
| `DELETE` | `/api/todos/:id` | Delete a todo |

## Pathfinder API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness |
| `GET` | `/api/session` | Current trail state |
| `POST` | `/api/session` | Persist counter, echo, step, theme |
| `POST` | `/api/reset` | Clear session |

### Browser checks

1. Load the hero and confirm the **Pathfinder** brand.
2. Click **Start trail**.
3. Increment the counter, type into the message field, advance steps, and toggle theme.
4. Confirm the status line and echo update after each action.
