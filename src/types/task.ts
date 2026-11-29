import type { Category } from './category';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  categoryId?: string | null;
  categoryName?: string | null;
  category?: Category | null;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
  categoryId?: string | null;
}

export type TaskStatusFilter = 'ALL' | 'ACTIVE' | 'COMPLETED';
export type TaskPriorityFilter = 'ALL' | TaskPriority;
export type TaskCategoryFilter = 'ALL' | 'UNCATEGORIZED' | string;

export interface TaskFilters {
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
  category: TaskCategoryFilter;
  search: string;
}

export interface TaskApi {
  getTasks(): Promise<Task[]>;
  createTask(input: TaskInput): Promise<Task>;
  updateTask(id: string, input: TaskInput): Promise<Task>;
  setTaskCompleted(id: string, completed: boolean): Promise<Task>;
  deleteTask(id: string): Promise<void>;
}
