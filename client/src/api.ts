export interface Note {
  id: string;
  text: string;
  createdAt: string;
}

const jsonHeaders = { "Content-Type": "application/json" };

export async function fetchNotes(): Promise<Note[]> {
  const res = await fetch("/api/notes");
  if (!res.ok) throw new Error(`Failed to load notes (${res.status})`);
  return res.json();
}

export async function createNote(text: string): Promise<Note> {
  const res = await fetch("/api/notes", {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(`Failed to create note (${res.status})`);
  return res.json();
}

export async function deleteNote(id: string): Promise<void> {
  const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`Failed to delete note (${res.status})`);
}
