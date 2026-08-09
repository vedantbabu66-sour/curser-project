const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { createApp } = require("../src/app");
const { DocumentStore, DEFAULT_MARKDOWN } = require("../src/store");
const { renderMarkdown } = require("../src/markdown");

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve(`http://127.0.0.1:${port}`);
    });
  });
}

function close(server) {
  return new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

async function json(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const body = res.status === 204 ? null : await res.json();
  return { status: res.status, body };
}

describe("markdown renderer", () => {
  it("renders headings, emphasis, quotes, and lists", () => {
    const html = renderMarkdown(DEFAULT_MARKDOWN);
    assert.match(html, /<h1>Live Markdown Preview<\/h1>/);
    assert.match(html, /<strong>rendered HTML<\/strong>/);
    assert.match(html, /<blockquote>/);
    assert.match(html, /<ol>/);
    assert.match(html, /First item/);
  });

  it("escapes raw HTML in source", () => {
    const html = renderMarkdown("<script>alert(1)</script>");
    assert.match(html, /&lt;script&gt;/);
    assert.doesNotMatch(html, /<script>/);
  });
});

describe("Live Markdown Preview API", () => {
  /** @type {http.Server} */
  let server;
  /** @type {string} */
  let base;

  before(async () => {
    server = createApp(new DocumentStore());
    base = await listen(server);
  });

  after(async () => {
    await close(server);
  });

  it("GET /api/health returns ok", async () => {
    const res = await json(`${base}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
  });

  it("GET /api/document returns the starter markdown", async () => {
    const res = await json(`${base}/api/document`);
    assert.equal(res.status, 200);
    assert.equal(res.body.content, DEFAULT_MARKDOWN);
  });

  it("POST /api/render turns markdown into HTML", async () => {
    const res = await json(`${base}/api/render`, {
      method: "POST",
      body: JSON.stringify({ markdown: "# Hello **world**" }),
    });
    assert.equal(res.status, 200);
    assert.match(res.body.html, /<h1>Hello <strong>world<\/strong><\/h1>/);
  });

  it("rejects non-string markdown", async () => {
    const res = await json(`${base}/api/render`, {
      method: "POST",
      body: JSON.stringify({ markdown: 42 }),
    });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /markdown/i);
  });

  it("PUT /api/document saves content", async () => {
    const saved = await json(`${base}/api/document`, {
      method: "PUT",
      body: JSON.stringify({ content: "## Saved note" }),
    });
    assert.equal(saved.status, 200);
    assert.equal(saved.body.content, "## Saved note");

    const loaded = await json(`${base}/api/document`);
    assert.equal(loaded.body.content, "## Saved note");
  });

  it("serves the UI shell", async () => {
    const res = await fetch(`${base}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Markstream/);
    assert.match(html, /id="editor"/);
    assert.match(html, /id="preview"/);
  });
});
