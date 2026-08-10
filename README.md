# Pathfinder

Browser integration lab for Cloud Agent UI verification.

Pathfinder is a small zero-dependency Node.js app with a clear click/type/step trail so agents can exercise browser tools against a predictable interface.

## Quick start

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm start` — serve the lab on port 3000
- `npm test` — API + static smoke tests (`node:test`)

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness |
| `GET` | `/api/session` | Current trail state |
| `POST` | `/api/session` | Persist counter, echo, step, theme |
| `POST` | `/api/reset` | Clear session |

## Browser checks

1. Load the hero and confirm the **Pathfinder** brand.
2. Click **Start trail**.
3. Increment the counter, type into the message field, advance steps, and toggle theme.
4. Confirm the status line and echo update after each action.
