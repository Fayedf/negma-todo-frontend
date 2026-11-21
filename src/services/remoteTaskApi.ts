import type { Task, TaskApi, TaskInput } from '../types/task';
import { request } from './httpClient';

export const remoteTaskApi: TaskApi = {
  getTasks: () => request<Task[]>('/tasks'),

  createTask: (input) =>
    request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateTask: (id, input) =>
    request<Task>(`/tasks/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),

  setTaskCompleted: (id, completed) =>
    request<Task>(`/tasks/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }),

  deleteTask: (id) =>
    request<void>(`/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
