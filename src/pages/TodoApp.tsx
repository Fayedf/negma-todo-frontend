import { useEffect, useMemo, useRef, useState } from 'react';
import { CircleAlert, Plus, RotateCcw } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { CategoryDialog } from '../components/CategoryDialog';
import { DeleteDialog } from '../components/DeleteDialog';
import { EmptyState } from '../components/EmptyState';
import { Sidebar } from '../components/Sidebar';
import { TaskCard } from '../components/TaskCard';
import { TaskEditor } from '../components/TaskEditor';
import { TaskSkeleton } from '../components/TaskSkeleton';
import { TaskToolbar } from '../components/TaskToolbar';
import { Toast, type ToastData } from '../components/Toast';
import { useCategories } from '../hooks/useCategories';
import { useTasks } from '../hooks/useTasks';
import type { Category } from '../types/category';
import type { Task, TaskFilters, TaskInput } from '../types/task';
import { fullArabicDate } from '../utils/date';

const defaultFilters: TaskFilters = {
  status: 'ALL',
  priority: 'ALL',
  category: 'ALL',
  search: '',
};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'صباح الخير';
  if (hour < 18) return 'مساء الإنجاز';
  return 'مساء الخير';
}

export function TodoApp() {
  const { logout } = useAuth();
  const { categories, createCategory, updateCategory } = useCategories();
  const [filters, setFilters] = useState<TaskFilters>(defaultFilters);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const {
    tasks,
    visibleTasks,
    stats,
    loading,
    error,
    reload,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
  } = useTasks(filters);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (editorOpen || taskToDelete || categoryDialogOpen) return;

      const target = event.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (event.key === '/' && !isInput) {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (
        (event.key === 'n' || event.key === 'N') &&
        !isInput &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        openNewTask();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [categoryDialogOpen, editorOpen, taskToDelete]);

  const categoryCounts = useMemo(() => {
    const byCategory: Record<string, number> = {};
    let uncategorized = 0;
    for (const task of tasks) {
      if (task.categoryId) {
        byCategory[task.categoryId] = (byCategory[task.categoryId] || 0) + 1;
      } else {
        uncategorized++;
      }
    }
    return {
      all: tasks.length,
      uncategorized,
      byCategory,
    };
  }, [tasks]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      const name = cat.categoryName || cat.name || cat.CategoryName || 'تصنيف';
      map.set(cat.id, name);
    }
    return map;
  }, [categories]);

  const hasFilters = useMemo(
    () =>
      filters.status !== 'ALL' ||
      filters.priority !== 'ALL' ||
      filters.category !== 'ALL' ||
      Boolean(filters.search),
    [filters],
  );

  const openNewTask = () => {
    setEditingTask(null);
    setEditorOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setEditorOpen(true);
  };

  const openAddCategory = () => {
    setCategoryToEdit(null);
    setCategoryDialogOpen(true);
  };

  const openEditCategory = (category: Category) => {
    setCategoryToEdit(category);
    setCategoryDialogOpen(true);
  };

  const handleSaveCategory = async (name: string) => {
    if (categoryToEdit) {
      await updateCategory(categoryToEdit.id, name);
      setToast({ type: 'success', message: 'تم تعديل اسم التصنيف.' });
    } else {
      await createCategory(name);
      setToast({ type: 'success', message: 'أُضيف التصنيف الجديد.' });
    }
  };

  const saveTask = async (input: TaskInput) => {
    if (editingTask) {
      await updateTask(editingTask.id, input);
      setToast({ type: 'success', message: 'تم حفظ التعديلات.' });
    } else {
      await createTask(input);
      setToast({ type: 'success', message: 'أُضيفت المهمة إلى يومك.' });
    }
  };

  const handleToggle = async (task: Task) => {
    try {
      await toggleTask(task.id, !task.completed);
      setToast({
        type: 'success',
        message: task.completed ? 'عادت المهمة إلى قائمة التنفيذ.' : 'أحسنت! تم إنجاز المهمة.',
      });
    } catch (err) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'تعذّر تحديث المهمة.' });
    }
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
      setToast({ type: 'success', message: 'تم حذف المهمة.' });
    } catch (err) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'تعذّر حذف المهمة.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="app-shell" dir="rtl">
      <Sidebar
        status={filters.status}
        onStatusChange={(status) => setFilters((current) => ({ ...current, status }))}
        categoryFilter={filters.category}
        onCategoryFilterChange={(category) => setFilters((current) => ({ ...current, category }))}
        categories={categories}
        categoryCounts={categoryCounts}
        onOpenAddCategory={openAddCategory}
        onOpenEditCategory={openEditCategory}
        stats={stats}
        hasError={Boolean(error)}
        onLogout={logout}
      />

      <main className="main-content">
        <header className="page-header">
          <div>
            <span className="today-label">{fullArabicDate()}</span>
            <h1>{greeting()} <span aria-hidden="true">👋</span></h1>
            <p>رتّب أولوياتك، وخذ يومك خطوة بخطوة.</p>
          </div>
          <button className="add-task-button" type="button" onClick={openNewTask}>
            <Plus size={20} />
            مهمة جديدة
          </button>
        </header>

        <section className="mini-stats" aria-label="ملخص المهام">
          <div><span>المتبقية</span><strong>{stats.active}</strong></div>
          <div><span>المكتملة</span><strong>{stats.completed}</strong></div>
          <div><span>إجمالي اليوم</span><strong>{stats.total}</strong></div>
        </section>

        <TaskToolbar
          search={filters.search}
          onSearchChange={(search) => setFilters((current) => ({ ...current, search }))}
          priority={filters.priority}
          onPriorityChange={(priority) => setFilters((current) => ({ ...current, priority }))}
          resultCount={visibleTasks.length}
          searchInputRef={searchInputRef}
        />

        <section className="task-section" aria-label="قائمة المهام">
          {loading ? (
            <TaskSkeleton />
          ) : error ? (
            <div className="error-state">
              <CircleAlert size={34} />
              <h2>لم نتمكن من تحميل المهام</h2>
              <p>{error}</p>
              <button type="button" onClick={() => void reload()}><RotateCcw size={17} /> إعادة المحاولة</button>
            </div>
          ) : visibleTasks.length ? (
            <div className="task-list">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  categoryName={
                    task.categoryId
                      ? categoryMap.get(task.categoryId) ||
                        task.categoryName ||
                        task.category?.categoryName ||
                        (task.category as any)?.name ||
                        (task.category as any)?.CategoryName
                      : null
                  }
                  onToggle={(selectedTask) => void handleToggle(selectedTask)}
                  onEdit={openEditTask}
                  onDelete={setTaskToDelete}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              filtered={hasFilters || tasks.length > 0}
              isCategoryFilter={filters.category !== 'ALL'}
              onAdd={openNewTask}
              onReset={() => setFilters(defaultFilters)}
            />
          )}
        </section>

        <footer className="page-footer">صُنعت لتمنح يومك مساحة أهدأ ✦</footer>
      </main>

      <TaskEditor
        task={editingTask}
        categories={categories}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSubmit={saveTask}
        onCreateCategory={createCategory}
      />
      <DeleteDialog
        task={taskToDelete}
        deleting={deleting}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
      <CategoryDialog
        open={categoryDialogOpen}
        category={categoryToEdit}
        onClose={() => setCategoryDialogOpen(false)}
        onSubmit={handleSaveCategory}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
