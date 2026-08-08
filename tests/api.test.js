const request = require("supertest");
const { createApp } = require("../src/app");
const { TaskStore } = require("../src/store");

function buildApp() {
  // In-memory store (no filePath) keeps tests isolated and fast.
  return createApp(new TaskStore());
}

describe("Task board API", () => {
  test("GET /api/health returns ok", async () => {
    const res = await request(buildApp()).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  test("starts with an empty task list", async () => {
    const res = await request(buildApp()).get("/api/tasks");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("creates a task", async () => {
    const app = buildApp();
    const res = await request(app).post("/api/tasks").send({ title: "Write docs" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: "Write docs", done: false });
    expect(res.body.id).toBeTruthy();

    const list = await request(app).get("/api/tasks");
    expect(list.body).toHaveLength(1);
  });

  test("rejects a task with an empty title", async () => {
    const res = await request(buildApp()).post("/api/tasks").send({ title: "   " });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/title/i);
  });

  test("toggles a task done state", async () => {
    const app = buildApp();
    const created = await request(app).post("/api/tasks").send({ title: "Ship it" });
    const id = created.body.id;

    const patched = await request(app).patch(`/api/tasks/${id}`).send({ done: true });
    expect(patched.status).toBe(200);
    expect(patched.body.done).toBe(true);
  });

  test("deletes a task", async () => {
    const app = buildApp();
    const created = await request(app).post("/api/tasks").send({ title: "Delete me" });
    const id = created.body.id;

    const del = await request(app).delete(`/api/tasks/${id}`);
    expect(del.status).toBe(204);

    const list = await request(app).get("/api/tasks");
    expect(list.body).toHaveLength(0);
  });

  test("returns 404 when updating a missing task", async () => {
    const res = await request(buildApp()).patch("/api/tasks/nope").send({ done: true });
    expect(res.status).toBe(404);
  });
});
