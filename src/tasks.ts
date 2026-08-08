export interface Task {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
}

export function createTask(title: string): Task {
  return {
    id: crypto.randomUUID(),
    title: title.trim(),
    done: false,
    createdAt: Date.now(),
  };
}

export function addTask(tasks: Task[], title: string): Task[] {
  const trimmed = title.trim();
  if (!trimmed) return tasks;
  return [createTask(trimmed), ...tasks];
}

export function toggleTask(tasks: Task[], id: string): Task[] {
  return tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task,
  );
}

export function removeTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function remaining(tasks: Task[]): number {
  return tasks.filter((task) => !task.done).length;
}
