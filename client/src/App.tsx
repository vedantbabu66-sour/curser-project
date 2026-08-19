import { useEffect, useState, type FormEvent } from "react";
import { api, type Todo } from "./api";

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .list()
      .then(setTodos)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function addTodo(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const todo = await api.create(title);
      setTodos((prev) => [...prev, todo]);
      setTitle("");
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function toggle(id: string) {
    const updated = await api.toggle(id);
    setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function remove(id: string) {
    await api.remove(id);
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <main className="app">
      <section className="card">
        <header className="header">
          <h1>Curser Todos</h1>
          <p className="subtitle">
            {loading
              ? "Loading…"
              : `${remaining} of ${todos.length} remaining`}
          </p>
        </header>

        <form className="add-form" onSubmit={addTodo}>
          <input
            aria-label="New todo"
            placeholder="What needs doing?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>

        {error && <p className="error">{error}</p>}

        <ul className="list">
          {todos.map((todo) => (
            <li key={todo.id} className={todo.completed ? "done" : ""}>
              <label>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggle(todo.id)}
                />
                <span>{todo.title}</span>
              </label>
              <button
                className="delete"
                aria-label={`Delete ${todo.title}`}
                onClick={() => remove(todo.id)}
              >
                ×
              </button>
            </li>
          ))}
          {!loading && todos.length === 0 && (
            <li className="empty">Nothing here yet — add your first todo!</li>
          )}
        </ul>
      </section>
    </main>
  );
}
