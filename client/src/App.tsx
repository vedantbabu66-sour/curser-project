import { useEffect, useState, type FormEvent } from "react";
import { createNote, deleteNote, fetchNotes, type Note } from "./api";

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNotes()
      .then(setNotes)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    try {
      const note = await createNote(trimmed);
      setNotes((prev) => [note, ...prev]);
      setText("");
      setError(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <main className="app">
      <div className="card">
        <header className="header">
          <h1>Notes</h1>
          <p className="subtitle">A tiny full-stack demo · React + Express</p>
        </header>

        <form className="composer" onSubmit={handleSubmit}>
          <input
            className="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a note and press Add…"
            aria-label="Note text"
          />
          <button className="button" type="submit" disabled={!text.trim()}>
            Add
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p className="empty">Loading…</p>
        ) : notes.length === 0 ? (
          <p className="empty">No notes yet. Add your first one above.</p>
        ) : (
          <ul className="list">
            {notes.map((note) => (
              <li className="note" key={note.id}>
                <div className="note-body">
                  <span className="note-text">{note.text}</span>
                  <time className="note-time">
                    {new Date(note.createdAt).toLocaleString()}
                  </time>
                </div>
                <button
                  className="delete"
                  onClick={() => handleDelete(note.id)}
                  aria-label={`Delete note: ${note.text}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
