const path = require("path");
const http = require("http");
const fs = require("fs");
const { DocumentStore } = require("./store");
const { renderMarkdown } = require("./markdown");

const PUBLIC_DIR = path.join(__dirname, "..", "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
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

function createApp(store = new DocumentStore()) {
  const server = http.createServer(async (req, res) => {
    try {
      const method = req.method || "GET";
      const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
      const pathname = url.pathname;

      if (method === "GET" && pathname === "/api/health") {
        return sendJson(res, 200, { status: "ok", uptime: process.uptime() });
      }

      if (method === "GET" && pathname === "/api/document") {
        return sendJson(res, 200, store.get());
      }

      if (method === "PUT" && pathname === "/api/document") {
        const body = await readBody(req);
        const doc = store.save(body.content);
        return sendJson(res, 200, doc);
      }

      if (method === "POST" && pathname === "/api/render") {
        const body = await readBody(req);
        if (typeof body.markdown !== "string") {
          return sendJson(res, 400, { error: "markdown must be a string" });
        }
        return sendJson(res, 200, { html: renderMarkdown(body.markdown) });
      }

      if (method === "GET") {
        return serveStatic(req, res, pathname);
      }

      sendJson(res, 404, { error: "not found" });
    } catch (err) {
      const status = err.status || 500;
      sendJson(res, status, { error: err.message || "internal error" });
    }
  });

  // Expose a tiny helper so tests can hit the handler without listen().
  server.handle = (req, res) => server.emit("request", req, res);
  return server;
}

module.exports = { createApp };
