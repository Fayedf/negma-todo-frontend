import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Tag, X } from 'lucide-react';
import type { Category } from '../types/category';

interface CategoryDialogProps {
  open: boolean;
  category: Category | null; // null = Add, Category = Rename
  onClose: () => void;
  onSubmit: (categoryName: string) => Promise<void>;
}

export function CategoryDialog({ open, category, onClose, onSubmit }: CategoryDialogProps) {
  const [categoryName, setCategoryName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setCategoryName(
      category?.categoryName ||
        category?.name ||
        (category as any)?.CategoryName ||
        '',
    );
    setError('');
  }, [open, category]);

  useEffect(() => {
    if (!open) return;

    inputRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
  }, [onClose, open, submitting]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const trimmed = categoryName.trim();
    if (!trimmed) {
      setError('يرجى إدخال اسم التصنيف.');
      return;
    }
    if (trimmed.length < 3) {
      setError('اسم التصنيف يجب أن يتكون من 3 أحرف على الأقل.');
      return;
    }
    if (trimmed.length > 100) {
      setError('اسم التصنيف يجب ألا يتجاوز 100 حرف.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmit(trimmed);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر حفظ التصنيف. حاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dialog-backdrop" onMouseDown={() => !submitting && onClose()}>
      <section
        ref={dialogRef}
        className="category-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-header">
          <div>
            <span>{category ? 'تحديث التصنيف' : 'تنظيم جديد'}</span>
            <h2 id="category-dialog-title">
              {category ? 'تعديل اسم التصنيف' : 'إضافة تصنيف جديد'}
            </h2>
          </div>
          <button type="button" onClick={onClose} disabled={submitting} aria-label="إغلاق">
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className={`form-field ${error ? 'has-error' : ''}`}>
            <span>اسم التصنيف <b>*</b></span>
            <div className="category-input-wrapper">
              <Tag size={18} aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={categoryName}
                onChange={(event) => {
                  setCategoryName(event.target.value);
                  if (error) setError('');
                }}
                maxLength={100}
                placeholder="مثال: الدراسة، العمل، مشاريع..."
                disabled={submitting}
              />
            </div>
            <small>{categoryName.length}/100</small>
            {error && <span className="field-error">{error}</span>}
          </label>

          <div className="dialog-actions">
            <button className="secondary-button" type="button" onClick={onClose} disabled={submitting}>
              إلغاء
            </button>
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? (
                <span className="button-spinner" />
              ) : category ? (
                'حفظ التعديل'
              ) : (
                'إضافة'
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
