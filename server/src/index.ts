import express, { type Request, type Response } from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";

interface Note {
  id: string;
  text: string;
  createdAt: string;
}

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors());
app.use(express.json());

// In-memory store seeded with a couple of example notes.
const notes: Note[] = [
  { id: randomUUID(), text: "Welcome to the Notes app", createdAt: new Date().toISOString() },
  { id: randomUUID(), text: "Add a note below to get started", createdAt: new Date().toISOString() },
];

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.get("/api/notes", (_req: Request, res: Response) => {
  res.json(notes);
});

app.post("/api/notes", (req: Request, res: Response) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) {
    return res.status(400).json({ error: "text is required" });
  }
  const note: Note = { id: randomUUID(), text, createdAt: new Date().toISOString() };
  notes.unshift(note);
  res.status(201).json(note);
});

app.delete("/api/notes/:id", (req: Request, res: Response) => {
  const index = notes.findIndex((n) => n.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "note not found" });
  }
  const [removed] = notes.splice(index, 1);
  res.json(removed);
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
