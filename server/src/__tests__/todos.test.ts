import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import { TodoStore } from "../todos.js";

describe("todos API", () => {
  it("reports health", async () => {
    const app = createApp();
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("creates and lists todos", async () => {
    const app = createApp(new TodoStore());

    const created = await request(app)
      .post("/api/todos")
      .send({ title: "write tests" });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ title: "write tests", completed: false });

    const list = await request(app).get("/api/todos");
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].title).toBe("write tests");
  });

  it("rejects empty titles", async () => {
    const app = createApp(new TodoStore());
    const res = await request(app).post("/api/todos").send({ title: "   " });
    expect(res.status).toBe(400);
  });

  it("toggles and deletes todos", async () => {
    const app = createApp(new TodoStore());
    const created = await request(app)
      .post("/api/todos")
      .send({ title: "ship it" });
    const id = created.body.id as string;

    const toggled = await request(app).patch(`/api/todos/${id}`);
    expect(toggled.status).toBe(200);
    expect(toggled.body.completed).toBe(true);

    const removed = await request(app).delete(`/api/todos/${id}`);
    expect(removed.status).toBe(204);

    const list = await request(app).get("/api/todos");
    expect(list.body).toHaveLength(0);
  });
});
