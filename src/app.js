const path = require("path");
const express = require("express");
const { TaskStore } = require("./store");

function createApp(store = new TaskStore()) {
  const app = express();
  app.use(express.json());

  const api = express.Router();

  api.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  api.get("/tasks", (_req, res) => {
    res.json(store.list());
  });

  api.post("/tasks", (req, res, next) => {
    try {
      const task = store.create(req.body && req.body.title);
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  });

  api.patch("/tasks/:id", (req, res, next) => {
    try {
      const task = store.update(req.params.id, req.body || {});
      res.json(task);
    } catch (err) {
      next(err);
    }
  });

  api.delete("/tasks/:id", (req, res, next) => {
    try {
      store.remove(req.params.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  app.use("/api", api);

  app.use(express.static(path.join(__dirname, "..", "public")));

  // JSON error handler so the API always responds with structured errors.
  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || "internal error" });
  });

  return app;
}

module.exports = { createApp };
