const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../src/app");
const { SessionStore } = require("../src/store");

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

async function json(base, path, options) {
  const res = await fetch(`${base}${path}`, options);
  const body = await res.json();
  return { res, body };
}

test("health and session round-trip", async () => {
  const store = new SessionStore();
  const server = createApp(store);
  const base = await listen(server);

  try {
    const health = await json(base, "/api/health");
    assert.equal(health.res.status, 200);
    assert.equal(health.body.ok, true);
    assert.equal(health.body.service, "pathfinder");

    const initial = await json(base, "/api/session");
    assert.equal(initial.body.counter, 0);
    assert.equal(initial.body.step, 1);
    assert.equal(initial.body.theme, "forest");

    const saved = await json(base, "/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        counter: 3,
        echo: "hello trail",
        step: 2,
        theme: "dusk",
        lastAction: "incremented",
      }),
    });
    assert.equal(saved.res.status, 200);
    assert.equal(saved.body.counter, 3);
    assert.equal(saved.body.echo, "hello trail");
    assert.equal(saved.body.step, 2);
    assert.equal(saved.body.theme, "dusk");

    const again = await json(base, "/api/session");
    assert.equal(again.body.counter, 3);
    assert.equal(again.body.theme, "dusk");

    const reset = await json(base, "/api/reset", { method: "POST" });
    assert.equal(reset.body.counter, 0);
    assert.equal(reset.body.theme, "forest");
    assert.equal(reset.body.step, 1);
  } finally {
    await close(server);
  }
});

test("rejects invalid JSON and serves index", async () => {
  const server = createApp(new SessionStore());
  const base = await listen(server);

  try {
    const bad = await fetch(`${base}/api/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not-json",
    });
    assert.equal(bad.status, 400);

    const page = await fetch(`${base}/`);
    assert.equal(page.status, 200);
    const html = await page.text();
    assert.match(html, /Pathfinder/);
    assert.match(html, /data-testid="btn-inc"/);
  } finally {
    await close(server);
  }
});

test("clamps and validates session fields", async () => {
  const server = createApp(new SessionStore());
  const base = await listen(server);

  try {
    const saved = await json(base, "/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        counter: -9.7,
        step: 99,
        theme: "neon",
        echo: "x".repeat(250),
      }),
    });
    assert.equal(saved.body.counter, 0);
    assert.equal(saved.body.step, 1);
    assert.equal(saved.body.theme, "forest");
    assert.equal(saved.body.echo.length, 200);
  } finally {
    await close(server);
  }
});
