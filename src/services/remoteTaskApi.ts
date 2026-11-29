import type { Task, TaskApi, TaskInput } from '../types/task';
import { request } from './httpClient';

function normalizeTask(raw: Task): Task {
  const rawCategoryId =
    raw.categoryId ??
    (raw as unknown as { CategoryId?: string | null }).CategoryId ??
    raw.category?.id ??
    raw.category?.CategoryId ??
    null;

  const categoryId =
    rawCategoryId && String(rawCategoryId).trim()
      ? String(rawCategoryId).trim()
      : null;

  return {
    ...raw,
    categoryId,
  };
}

function sanitizeTaskInput(input: TaskInput): TaskInput {
  return {
    title: input.title,
    description: input.description,
    priority: input.priority,
    dueDate: input.dueDate ?? null,
    categoryId: input.categoryId && input.categoryId.trim() ? input.categoryId.trim() : null,
  };
}

export const remoteTaskApi: TaskApi = {
  getTasks: async () => {
    const tasks = await request<Task[]>('/tasks');
    return Array.isArray(tasks) ? tasks.map(normalizeTask) : [];
  },

  createTask: async (input) => {
    const created = await request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(sanitizeTaskInput(input)),
    });
    return normalizeTask(created);
  },

  updateTask: async (id, input) => {
    const updated = await request<Task>(`/tasks/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(sanitizeTaskInput(input)),
    });
    return normalizeTask(updated);
  },

  setTaskCompleted: async (id, completed) => {
    const updated = await request<Task>(`/tasks/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    });
    return normalizeTask(updated);
  },

  deleteTask: (id) =>
    request<void>(`/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
