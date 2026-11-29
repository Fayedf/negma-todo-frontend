import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { taskApi } from '../services/taskApi';
import type { Task, TaskFilters, TaskInput } from '../types/task';

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'حدث خطأ غير متوقع. حاول مرة أخرى.';

export function useTasks(filters: TaskFilters) {
  const { token } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    if (!token) {
      setTasks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setTasks(await taskApi.getTasks());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      setTasks([]);
      setLoading(false);
      return;
    }
    void loadTasks();
  }, [loadTasks, token]);

  const visibleTasks = useMemo(() => {
    const term = filters.search.trim().toLocaleLowerCase('ar');
    return tasks
      .filter((task) => {
        if (filters.status === 'ACTIVE' && task.completed) return false;
        if (filters.status === 'COMPLETED' && !task.completed) return false;
        if (filters.priority !== 'ALL' && task.priority !== filters.priority) return false;
        if (filters.category !== 'ALL') {
          if (filters.category === 'UNCATEGORIZED') {
            if (task.categoryId) return false;
          } else if (task.categoryId !== filters.category) {
            return false;
          }
        }
        if (term && !`${task.title} ${task.description}`.toLocaleLowerCase('ar').includes(term)) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
        if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [filters, tasks]);

  const createTask = useCallback(async (input: TaskInput) => {
    const created = await taskApi.createTask(input);
    setTasks((current) => [created, ...current]);
    return created;
  }, []);

  const updateTask = useCallback(async (id: string, input: TaskInput) => {
    const updated = await taskApi.updateTask(id, input);
    setTasks((current) => current.map((task) => (task.id === id ? updated : task)));
    return updated;
  }, []);

  const toggleTask = useCallback(async (id: string, completed: boolean) => {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, completed } : task)));
    try {
      const updated = await taskApi.setTaskCompleted(id, completed);
      setTasks((current) => current.map((task) => (task.id === id ? updated : task)));
    } catch (err) {
      setTasks((current) => current.map((task) => (task.id === id ? { ...task, completed: !completed } : task)));
      throw err;
    }
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    await taskApi.deleteTask(id);
    setTasks((current) => current.filter((task) => task.id !== id));
  }, []);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    return {
      total: tasks.length,
      completed,
      active: tasks.length - completed,
      progress: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    };
  }, [tasks]);

  return {
    tasks,
    visibleTasks,
    stats,
    loading,
    error,
    reload: loadTasks,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
  };
}
