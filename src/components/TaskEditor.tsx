import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CalendarDays, X } from 'lucide-react';
import { ApiError, toArabicErrorMessage } from '../services/httpClient';
import type { Category } from '../types/category';
import type { Task, TaskInput, TaskPriority } from '../types/task';
import { CategorySelect, getCategoryDisplayName } from './CategorySelect';

interface TaskEditorProps {
  task: Task | null;
  categories: Category[];
  open: boolean;
  onClose: () => void;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCreateCategory: (categoryName: string) => Promise<Category>;
}

const priorityOptions: { value: TaskPriority; label: string; helper: string }[] = [
  { value: 'LOW', label: 'هادئة', helper: 'يمكن تأجيلها' },
  { value: 'MEDIUM', label: 'متوسطة', helper: 'مهمة قريبًا' },
  { value: 'HIGH', label: 'عالية', helper: 'تحتاج تركيزًا' },
];

export function TaskEditor({
  task,
  categories,
  open,
  onClose,
  onSubmit,
  onCreateCategory,
}: TaskEditorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const dialogRef = useRef<HTMLElement>(null);
  const submittingRef = useRef(false);
  const categoryIdRef = useRef('');
  const newCategoryNameRef = useRef('');

  const updateCategoryId = (nextId: string) => {
    categoryIdRef.current = nextId;
    setCategoryId(nextId);
  };

  const updateNewCategoryName = (nextName: string) => {
    newCategoryNameRef.current = nextName;
    setNewCategoryName(nextName);
  };

  useEffect(() => {
    if (!open) return;
    setTitle(task?.title || '');
    setDescription(task?.description || '');
    setPriority(task?.priority || 'MEDIUM');
    setDueDate(task?.dueDate || '');
    updateCategoryId(task?.categoryId ?? task?.category?.id ?? '');
    updateNewCategoryName('');
    setError('');
    setFieldErrors({});
  }, [open, task]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) {
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length > 0) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, open, saving]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || submittingRef.current) return;

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('اكتب عنوانًا واضحًا للمهمة.');
      setFieldErrors({ title: 'عنوان المهمة مطلوب ولا يمكن أن يكون فارغًا.' });
      return;
    }

    const cleanCategoryId = categoryIdRef.current.trim();
    const cleanNewCategoryName = newCategoryNameRef.current.trim();
    const initialTaskCategoryId = (task?.categoryId ?? task?.category?.id ?? '').trim();

    const selectedExistingCategory = cleanCategoryId
      ? categories.find((cat) => cat.id === cleanCategoryId) ?? null
      : null;

    const hasInheritedTaskCategory =
      !selectedExistingCategory &&
      Boolean(cleanCategoryId) &&
      Boolean(initialTaskCategoryId) &&
      cleanCategoryId === initialTaskCategoryId;

    if (!selectedExistingCategory && !hasInheritedTaskCategory && cleanNewCategoryName) {
      const matchingExisting = categories.find(
        (cat) =>
          getCategoryDisplayName(cat).trim().toLowerCase() ===
          cleanNewCategoryName.toLowerCase(),
      );
      if (!matchingExisting) {
        if (cleanNewCategoryName.length < 3) {
          setError('اسم التصنيف يجب أن يتكون من 3 أحرف على الأقل.');
          return;
        }
        if (cleanNewCategoryName.length > 100) {
          setError('اسم التصنيف يجب ألا يتجاوز 100 حرف.');
          return;
        }
      }
    }

    submittingRef.current = true;
    setSaving(true);
    setError('');
    setFieldErrors({});
    try {
      let resolvedCategoryId: string | null = null;

      if (selectedExistingCategory) {
        resolvedCategoryId = selectedExistingCategory.id;
      } else if (hasInheritedTaskCategory) {
        resolvedCategoryId = cleanCategoryId;
      } else if (cleanNewCategoryName) {
        const matchingExisting = categories.find(
          (cat) =>
            getCategoryDisplayName(cat).trim().toLowerCase() ===
            cleanNewCategoryName.toLowerCase(),
        );

        if (matchingExisting) {
          resolvedCategoryId = matchingExisting.id;
          updateCategoryId(matchingExisting.id);
          updateNewCategoryName('');
        } else {
          const createdCategory = await onCreateCategory(cleanNewCategoryName);
          const createdId = createdCategory?.id?.trim();
          if (!createdId) {
            throw new Error('لم يُرجع الخادم معرّفًا صالحًا للتصنيف.');
          }
          // Immediately select and retain the real backend UUID so retrying
          // after a task error does not create another category.
          resolvedCategoryId = createdId;
          updateCategoryId(createdId);
          updateNewCategoryName('');
        }
      }

      await onSubmit({
        title: cleanTitle,
        description: description.trim(),
        priority,
        dueDate: dueDate || null,
        categoryId: resolvedCategoryId,
      });
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(err.fieldErrors);
        setError(toArabicErrorMessage(err, 'يرجى تصحيح الأخطاء الموضحة أدناه.'));
      } else {
        setError(toArabicErrorMessage(err, 'تعذّر حفظ المهمة. يرجى المحاولة مرة أخرى.'));
      }
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="dialog-backdrop" onMouseDown={() => !saving && onClose()}>
      <section
        ref={dialogRef}
        className="task-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-header">
          <div>
            <span>{task ? 'تحديث التفاصيل' : 'خطوة جديدة'}</span>
            <h2 id="editor-title">{task ? 'تعديل المهمة' : 'إضافة مهمة'}</h2>
          </div>
          <button type="button" onClick={onClose} disabled={saving} aria-label="إغلاق">
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className={`form-field ${fieldErrors.title ? 'has-error' : ''}`}>
            <span>عنوان المهمة <b>*</b></span>
            <input
              autoFocus
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: '' }));
                }
              }}
              maxLength={120}
              placeholder="مثال: مراجعة تقرير المشروع"
              disabled={saving}
            />
            <small>{title.length}/120</small>
            {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
          </label>

          <label className={`form-field ${fieldErrors.description ? 'has-error' : ''}`}>
            <span>وصف مختصر</span>
            <textarea
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({ ...prev, description: '' }));
                }
              }}
              maxLength={500}
              rows={4}
              placeholder="أضف أي تفاصيل تساعدك على البدء..."
              disabled={saving}
            />
            <small>{description.length}/500</small>
            {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
          </label>

          <fieldset className="priority-options">
            <legend>الأولوية</legend>
            <div>
              {priorityOptions.map((option) => (
                <label key={option.value} className={priority === option.value ? 'selected' : ''}>
                  <input
                    type="radio"
                    name="priority"
                    value={option.value}
                    checked={priority === option.value}
                    onChange={() => {
                      setPriority(option.value);
                      if (fieldErrors.priority) {
                        setFieldErrors((prev) => ({ ...prev, priority: '' }));
                      }
                    }}
                    disabled={saving}
                  />
                  <i className={option.value.toLowerCase()} />
                  <span>
                    <strong>{option.label}</strong>
                    <small>{option.helper}</small>
                  </span>
                </label>
              ))}
            </div>
            {fieldErrors.priority && <span className="field-error">{fieldErrors.priority}</span>}
          </fieldset>

          <label className={`form-field date-field ${fieldErrors.dueDate ? 'has-error' : ''}`}>
            <span>موعد الإنجاز</span>
            <div>
              <CalendarDays size={19} />
              <input
                type="date"
                value={dueDate}
                onChange={(event) => {
                  setDueDate(event.target.value);
                  if (fieldErrors.dueDate) {
                    setFieldErrors((prev) => ({ ...prev, dueDate: '' }));
                  }
                }}
                disabled={saving}
              />
            </div>
            {fieldErrors.dueDate && <span className="field-error">{fieldErrors.dueDate}</span>}
          </label>

          <div className="form-field select-field">
            <span>التصنيف (اختياري)</span>
            <CategorySelect
              value={categoryId}
              onChange={(nextCategoryId) => {
                updateCategoryId(nextCategoryId);
                if (error) setError('');
              }}
              pendingCategoryName={newCategoryName}
              onPendingCategoryNameChange={(nextName) => {
                updateNewCategoryName(nextName);
                if (error) setError('');
              }}
              categories={categories}
              onCreateCategory={onCreateCategory}
              disabled={saving}
            />
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="dialog-actions">
            <button className="secondary-button" type="button" onClick={onClose} disabled={saving}>
              إلغاء
            </button>
            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? <span className="button-spinner" /> : task ? 'حفظ التعديلات' : 'إضافة المهمة'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
