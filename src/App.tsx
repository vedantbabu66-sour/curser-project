import { useEffect, useState } from "react";
import { addTask, remaining, removeTask, toggleTask, type Task } from "./tasks";
import "./App.css";

const STORAGE_KEY = "curser-project.tasks";

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Task[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    setTasks((current) => addTask(current, draft));
    setDraft("");
  }

  const left = remaining(tasks);

  return (
    <main className="app">
      <header className="app__header">
        <h1>curser-project</h1>
        <p className="app__subtitle">
          A minimal task board that proves the dev environment runs end to end.
        </p>
      </header>

      <form className="composer" onSubmit={handleAdd}>
        <input
          className="composer__input"
          aria-label="New task"
          placeholder="Add a task and press Enter…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button className="composer__button" type="submit" disabled={!draft.trim()}>
          Add
        </button>
      </form>

      <section className="board" aria-live="polite">
        {tasks.length === 0 ? (
          <p className="board__empty">No tasks yet. Add your first one above.</p>
        ) : (
          <ul className="board__list">
            {tasks.map((task) => (
              <li
                key={task.id}
                className={`task ${task.done ? "task--done" : ""}`}
              >
                <label className="task__label">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => setTasks((c) => toggleTask(c, task.id))}
                  />
                  <span className="task__title">{task.title}</span>
                </label>
                <button
                  className="task__delete"
                  aria-label={`Delete ${task.title}`}
                  onClick={() => setTasks((c) => removeTask(c, task.id))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="app__footer">
        <span data-testid="remaining">{left} remaining</span>
        <span>{tasks.length} total</span>
      </footer>
    </main>
  );
}
