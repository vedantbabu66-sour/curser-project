const fs = require("fs");
const path = require("path");

function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * A tiny task store. When `filePath` is provided the data is persisted to a
 * JSON file so tasks survive server restarts; otherwise it stays in memory
 * (used by the tests).
 */
class TaskStore {
  constructor(filePath = null) {
    this.filePath = filePath;
    this.tasks = [];
    if (this.filePath) {
      this._load();
    }
  }

  _load() {
    try {
      const raw = fs.readFileSync(this.filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.tasks = parsed;
      }
    } catch (err) {
      // Missing or unreadable file just means we start empty.
      this.tasks = [];
    }
  }

  _persist() {
    if (!this.filePath) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.tasks, null, 2));
  }

  list() {
    return this.tasks;
  }

  create(title) {
    const clean = String(title || "").trim();
    if (!clean) {
      const err = new Error("title is required");
      err.status = 400;
      throw err;
    }
    const task = {
      id: createId(),
      title: clean,
      done: false,
      createdAt: new Date().toISOString(),
    };
    this.tasks.push(task);
    this._persist();
    return task;
  }

  update(id, patch) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      const err = new Error("task not found");
      err.status = 404;
      throw err;
    }
    if (typeof patch.title === "string" && patch.title.trim()) {
      task.title = patch.title.trim();
    }
    if (typeof patch.done === "boolean") {
      task.done = patch.done;
    }
    this._persist();
    return task;
  }

  remove(id) {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) {
      const err = new Error("task not found");
      err.status = 404;
      throw err;
    }
    const [removed] = this.tasks.splice(idx, 1);
    this._persist();
    return removed;
  }
}

module.exports = { TaskStore };
