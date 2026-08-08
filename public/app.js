const api = {
  async list() {
    const res = await fetch("/api/tasks");
    if (!res.ok) throw new Error("failed to load tasks");
    return res.json();
  },
  async create(title) {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) throw new Error("failed to create task");
    return res.json();
  },
  async update(id, patch) {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error("failed to update task");
    return res.json();
  },
  async remove(id) {
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("failed to delete task");
  },
  async health() {
    const res = await fetch("/api/health");
    if (!res.ok) throw new Error("unhealthy");
    return res.json();
  },
};

const state = { tasks: [], filter: "all" };

const els = {
  form: document.getElementById("task-form"),
  input: document.getElementById("task-input"),
  list: document.getElementById("task-list"),
  empty: document.getElementById("empty"),
  count: document.getElementById("count"),
  filters: document.querySelectorAll(".filter"),
  statusDot: document.getElementById("status-dot"),
  statusText: document.getElementById("status-text"),
};

function filtered() {
  if (state.filter === "active") return state.tasks.filter((t) => !t.done);
  if (state.filter === "done") return state.tasks.filter((t) => t.done);
  return state.tasks;
}

function render() {
  const items = filtered();
  els.list.innerHTML = "";
  els.empty.style.display = items.length ? "none" : "block";

  for (const task of items) {
    const li = document.createElement("li");
    li.className = "task" + (task.done ? " done" : "");
    li.dataset.id = task.id;

    const check = document.createElement("button");
    check.className = "check";
    check.type = "button";
    check.textContent = "✓";
    check.title = task.done ? "Mark as active" : "Mark as done";
    check.addEventListener("click", () => toggle(task));

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const del = document.createElement("button");
    del.className = "delete";
    del.type = "button";
    del.textContent = "×";
    del.title = "Delete task";
    del.addEventListener("click", () => remove(task));

    li.append(check, title, del);
    els.list.appendChild(li);
  }

  const remaining = state.tasks.filter((t) => !t.done).length;
  els.count.textContent = `${remaining} of ${state.tasks.length} left`;
}

async function refresh() {
  state.tasks = await api.list();
  render();
}

async function add(title) {
  const task = await api.create(title);
  state.tasks.push(task);
  render();
}

async function toggle(task) {
  const updated = await api.update(task.id, { done: !task.done });
  Object.assign(task, updated);
  render();
}

async function remove(task) {
  await api.remove(task.id);
  state.tasks = state.tasks.filter((t) => t.id !== task.id);
  render();
}

els.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const value = els.input.value.trim();
  if (!value) return;
  els.input.value = "";
  try {
    await add(value);
  } catch (err) {
    setStatus(false, err.message);
  }
});

els.filters.forEach((btn) => {
  btn.addEventListener("click", () => {
    els.filters.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.filter = btn.dataset.filter;
    render();
  });
});

function setStatus(ok, text) {
  els.statusDot.className = "status-dot " + (ok ? "ok" : "err");
  els.statusText.textContent = text;
}

async function init() {
  try {
    await api.health();
    await refresh();
    setStatus(true, "connected to API");
  } catch (err) {
    setStatus(false, "API unavailable");
  }
}

init();
