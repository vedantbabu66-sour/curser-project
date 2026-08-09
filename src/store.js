const fs = require("fs");
const path = require("path");

const DEFAULT_MARKDOWN = `# Live Markdown Preview

Start typing on the left, and see the **rendered HTML** on the right.

> Blockquotes are supported!

1. First item
2. Second item
`;

/**
 * Persists the single markdown document. When `filePath` is omitted the
 * document lives only in memory (used by tests).
 */
class DocumentStore {
  constructor(filePath = null) {
    this.filePath = filePath;
    this.content = DEFAULT_MARKDOWN;
    this.updatedAt = new Date().toISOString();
    if (this.filePath) {
      this._load();
    }
  }

  _load() {
    try {
      const raw = fs.readFileSync(this.filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.content === "string") {
        this.content = parsed.content;
        this.updatedAt = parsed.updatedAt || new Date().toISOString();
      }
    } catch {
      // Missing / unreadable file → keep the default starter document.
    }
  }

  _persist() {
    if (!this.filePath) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(
      this.filePath,
      JSON.stringify(
        { content: this.content, updatedAt: this.updatedAt },
        null,
        2
      )
    );
  }

  get() {
    return { content: this.content, updatedAt: this.updatedAt };
  }

  save(content) {
    if (typeof content !== "string") {
      const err = new Error("content must be a string");
      err.status = 400;
      throw err;
    }
    this.content = content;
    this.updatedAt = new Date().toISOString();
    this._persist();
    return this.get();
  }
}

module.exports = { DocumentStore, DEFAULT_MARKDOWN };
