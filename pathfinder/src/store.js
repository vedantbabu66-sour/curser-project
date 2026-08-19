const fs = require("fs");
const path = require("path");
const { EventEmitter } = require("events");

const DEFAULT_STATE = {
  counter: 0,
  echo: "",
  step: 1,
  theme: "forest",
  lastAction: "ready",
  updatedAt: null,
};

class SessionStore extends EventEmitter {
  constructor(filePath) {
    super();
    this.filePath = filePath;
    this.state = { ...DEFAULT_STATE };
    this._loaded = false;
  }

  ensureLoaded() {
    if (this._loaded) return;
    this._loaded = true;
    if (!this.filePath) return;
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, "utf8");
        const parsed = JSON.parse(raw);
        this.state = { ...DEFAULT_STATE, ...parsed };
      }
    } catch {
      this.state = { ...DEFAULT_STATE };
    }
  }

  get() {
    this.ensureLoaded();
    return { ...this.state };
  }

  save(partial = {}) {
    this.ensureLoaded();
    this.state = {
      ...this.state,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    if (this.filePath) {
      const dir = path.dirname(this.filePath);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.filePath, JSON.stringify(this.state, null, 2));
    }
    this.emit("change", this.get());
    return this.get();
  }

  reset() {
    this.ensureLoaded();
    this.state = { ...DEFAULT_STATE, updatedAt: new Date().toISOString() };
    if (this.filePath) {
      const dir = path.dirname(this.filePath);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.filePath, JSON.stringify(this.state, null, 2));
    }
    this.emit("change", this.get());
    return this.get();
  }
}

module.exports = { SessionStore, DEFAULT_STATE };
