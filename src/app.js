const path = require("path");
const http = require("http");
const fs = require("fs");
const { SessionStore } = require("./store");

const PUBLIC_DIR = path.join(__dirname, "..", "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error("invalid JSON body");
        err.status = 400;
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function serveStatic(req, res, urlPath) {
  let rel = urlPath === "/" ? "/index.html" : urlPath;
  rel = decodeURIComponent(rel.split("?")[0]);
  if (rel.includes("..")) {
    res.writeHead(400);
    res.end("bad path");
    return;
  }

  const filePath = path.join(PUBLIC_DIR, rel);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(400);
    res.end("bad path");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
}

function createApp(store = new SessionStore()) {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
      const { pathname } = url;

      if (req.method === "GET" && pathname === "/api/health") {
        sendJson(res, 200, { ok: true, service: "pathfinder", time: new Date().toISOString() });
        return;
      }

      if (req.method === "GET" && pathname === "/api/session") {
        sendJson(res, 200, store.get());
        return;
      }

      if (req.method === "POST" && pathname === "/api/session") {
        const body = await readBody(req);
        const next = {};
        if (typeof body.counter === "number" && Number.isFinite(body.counter)) {
          next.counter = Math.max(0, Math.floor(body.counter));
        }
        if (typeof body.echo === "string") {
          next.echo = body.echo.slice(0, 200);
        }
        if (typeof body.step === "number" && [1, 2, 3].includes(body.step)) {
          next.step = body.step;
        }
        if (body.theme === "forest" || body.theme === "dusk") {
          next.theme = body.theme;
        }
        if (typeof body.lastAction === "string") {
          next.lastAction = body.lastAction.slice(0, 80);
        }
        sendJson(res, 200, store.save(next));
        return;
      }

      if (req.method === "POST" && pathname === "/api/reset") {
        sendJson(res, 200, store.reset());
        return;
      }

      if (req.method === "GET" || req.method === "HEAD") {
        serveStatic(req, res, pathname);
        return;
      }

      sendJson(res, 405, { error: "method not allowed" });
    } catch (err) {
      const status = err.status || 500;
      sendJson(res, status, { error: err.message || "server error" });
    }
  });

  return server;
}

module.exports = { createApp };
