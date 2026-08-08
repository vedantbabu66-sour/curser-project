import { describe, expect, it } from "vitest";
import { addTask, remaining, removeTask, toggleTask, type Task } from "./tasks";

describe("task operations", () => {
  it("adds a task to the front of the list", () => {
    const result = addTask([], "Write docs");
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Write docs");
    expect(result[0].done).toBe(false);
  });

  it("ignores blank titles", () => {
    expect(addTask([], "   ")).toHaveLength(0);
  });

  it("toggles a task's done state", () => {
    const [task] = addTask([], "Ship it");
    const toggled = toggleTask([task], task.id);
    expect(toggled[0].done).toBe(true);
    expect(toggleTask(toggled, task.id)[0].done).toBe(false);
  });

  it("removes a task by id", () => {
    const tasks = addTask(addTask([], "one"), "two");
    const remainingTasks = removeTask(tasks, tasks[0].id);
    expect(remainingTasks).toHaveLength(1);
    expect(remainingTasks[0].title).toBe("one");
  });

  it("counts remaining (not done) tasks", () => {
    const tasks: Task[] = [
      { id: "1", title: "a", done: false, createdAt: 0 },
      { id: "2", title: "b", done: true, createdAt: 0 },
      { id: "3", title: "c", done: false, createdAt: 0 },
    ];
    expect(remaining(tasks)).toBe(2);
  });
});
