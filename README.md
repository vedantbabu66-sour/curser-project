# curser-project

A minimal, modern web app scaffold used to bootstrap and validate the
development environment. It's a small task board built with **Vite + React +
TypeScript** that adds, toggles, and deletes tasks (persisted to
`localStorage`).

## Requirements

- Node.js 20+ (the Cloud Agent image ships Node 22)
- npm 10+

## Getting started

```bash
npm ci          # install exact dependencies from package-lock.json
npm run dev     # start the Vite dev server on http://localhost:5173
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server (host `0.0.0.0`, port `5173`). |
| `npm run build` | Type-check and produce a production build in `dist/`. |
| `npm run preview` | Serve the production build on port `4173`. |
| `npm run lint` | Run ESLint over the project. |
| `npm run typecheck` | Run the TypeScript project references without emitting. |
| `npm test` | Run the Vitest unit and component tests. |

## Cloud Agent environment

The Cloud Agent environment is defined in
[`.cursor/environment.json`](.cursor/environment.json):

- `install`: `npm ci` restores dependencies from the committed lockfile.
- `terminals.dev`: runs `npm run dev` so the app is available while an agent works.
- `ports`: exposes `5173` for the dev server.

## Project layout

```
.
├── index.html          # Vite entry HTML
├── src/
│   ├── App.tsx         # Task board UI
│   ├── tasks.ts        # Pure task operations (unit-tested)
│   ├── main.tsx        # React entry point
│   └── *.test.{ts,tsx} # Vitest tests
└── .cursor/environment.json
```
