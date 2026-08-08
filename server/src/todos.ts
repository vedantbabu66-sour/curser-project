export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

/**
 * Minimal in-memory store for todos. Kept intentionally simple so the
 * development environment can be validated end-to-end without an external
 * database dependency.
 */
export class TodoStore {
  private todos = new Map<string, Todo>();

  list(): Todo[] {
    return [...this.todos.values()].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt),
    );
  }

  create(title: string): Todo {
    const trimmed = title.trim();
    if (!trimmed) {
      throw new Error("title must not be empty");
    }
    const todo: Todo = {
      id: crypto.randomUUID(),
      title: trimmed,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    this.todos.set(todo.id, todo);
    return todo;
  }

  toggle(id: string): Todo | undefined {
    const todo = this.todos.get(id);
    if (!todo) return undefined;
    todo.completed = !todo.completed;
    return todo;
  }

  remove(id: string): boolean {
    return this.todos.delete(id);
  }
}
