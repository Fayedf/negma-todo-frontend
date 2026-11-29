import { CalendarDays, Pencil, Tag, Trash2 } from 'lucide-react';
import type { Task, TaskPriority } from '../types/task';
import { formatTaskDate, isOverdue } from '../utils/date';

interface TaskCardProps {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  categoryName?: string | null;
}

const priorityLabels: Record<TaskPriority, string> = {
  HIGH: 'عالية',
  MEDIUM: 'متوسطة',
  LOW: 'هادئة',
};

export function TaskCard({ task, onToggle, onEdit, onDelete, categoryName }: TaskCardProps) {
  const overdue = isOverdue(task.dueDate, task.completed);

  return (
    <article className={`task-card priority-${task.priority.toLowerCase()} ${task.completed ? 'completed' : ''}`}>
      <button
        className="task-check"
        type="button"
        onClick={() => onToggle(task)}
        aria-label={task.completed ? `إعادة فتح ${task.title}` : `إكمال ${task.title}`}
        aria-pressed={task.completed}
      >
        <span>{task.completed && '✓'}</span>
      </button>

      <div className="task-content">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <div className="task-badges">
            {categoryName && (
              <span className="category-badge">
                <Tag size={12} aria-hidden="true" />
                {categoryName}
              </span>
            )}
            <span className={`priority-badge ${task.priority.toLowerCase()}`}>
              <i /> {priorityLabels[task.priority]}
            </span>
          </div>
        </div>
        {task.description && <p>{task.description}</p>}
        <div className="task-meta">
          {task.dueDate ? (
            <span className={overdue ? 'overdue' : ''}>
              <CalendarDays size={15} />
              {overdue ? 'متأخرة · ' : ''}{formatTaskDate(task.dueDate)}
            </span>
          ) : (
            <span className="no-date">بلا موعد محدد</span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button type="button" onClick={() => onEdit(task)} aria-label={`تعديل ${task.title}`}>
          <Pencil size={18} />
        </button>
        <button className="delete" type="button" onClick={() => onDelete(task)} aria-label={`حذف ${task.title}`}>
          <Trash2 size={18} />
        </button>
      </div>
    </article>
  );
}
