# curser-project

A small full-stack **Task Board** demo used as the reference application for the
Cloud Agent development environment.

- **Backend:** Node.js + [Express](https://expressjs.com/) REST API
- **Frontend:** dependency-free modern static UI (HTML/CSS/JS)
- **Storage:** tasks persisted to a local JSON file (`data/tasks.json`)
- **Tests:** [Jest](https://jestjs.io/) + [supertest](https://github.com/ladjs/supertest)

## Requirements

- Node.js >= 20

## Getting started

```bash
npm install       # install dependencies
npm start         # start the server on http://localhost:3000
npm test          # run the automated test suite
```

Then open <http://localhost:3000> in your browser.

## API

| Method | Path              | Description                     |
| ------ | ----------------- | ------------------------------- |
| GET    | `/api/health`     | Health check                    |
| GET    | `/api/tasks`      | List all tasks                  |
| POST   | `/api/tasks`      | Create a task (`{ "title" }`)   |
| PATCH  | `/api/tasks/:id`  | Update a task (`done` / `title`)|
| DELETE | `/api/tasks/:id`  | Delete a task                   |

## Configuration

| Env var     | Default              | Description                 |
| ----------- | -------------------- | --------------------------- |
| `PORT`      | `3000`               | Port the server listens on  |
| `HOST`      | `0.0.0.0`            | Host/interface to bind      |
| `DATA_FILE` | `data/tasks.json`    | JSON file used for storage  |
