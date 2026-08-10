import express, { type Express } from "express";
import { TodoStore } from "./todos.js";

export function createApp(store: TodoStore = new TodoStore()): Express {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/todos", (_req, res) => {
    res.json(store.list());
  });

  app.post("/api/todos", (req, res) => {
    const title = typeof req.body?.title === "string" ? req.body.title : "";
    if (!title.trim()) {
      res.status(400).json({ error: "title is required" });
      return;
    }
    const todo = store.create(title);
    res.status(201).json(todo);
  });

  app.patch("/api/todos/:id", (req, res) => {
    const todo = store.toggle(req.params.id);
    if (!todo) {
      res.status(404).json({ error: "todo not found" });
      return;
    }
    res.json(todo);
  });

  app.delete("/api/todos/:id", (req, res) => {
    const removed = store.remove(req.params.id);
    if (!removed) {
      res.status(404).json({ error: "todo not found" });
      return;
    }
    res.status(204).end();
  });

  return app;
}
