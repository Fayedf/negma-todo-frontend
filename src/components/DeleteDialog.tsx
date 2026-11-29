import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { Task } from '../types/task';

interface DeleteDialogProps {
  task: Task | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteDialog({ task, deleting, onCancel, onConfirm }: DeleteDialogProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!task) return;

    cancelButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) {
        onCancel();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
  }, [deleting, onCancel, task]);

  if (!task) return null;

  return (
    <div className="dialog-backdrop delete-backdrop" onMouseDown={() => !deleting && onCancel()}>
      <section
        ref={dialogRef}
        className="delete-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="dialog-close" type="button" onClick={onCancel} disabled={deleting} aria-label="إغلاق">
          <X size={20} />
        </button>
        <div className="delete-icon"><AlertTriangle size={27} /></div>
        <h2 id="delete-title">حذف المهمة؟</h2>
        <p>سيتم حذف «{task.title}» نهائيًا، ولا يمكن التراجع عن هذه الخطوة.</p>
        <div className="dialog-actions">
          <button
            ref={cancelButtonRef}
            className="secondary-button"
            type="button"
            onClick={onCancel}
            disabled={deleting}
          >
            إبقاء المهمة
          </button>
          <button className="danger-button" type="button" onClick={onConfirm} disabled={deleting}>
            {deleting ? <span className="button-spinner dark" /> : 'نعم، احذفها'}
          </button>
        </div>
      </section>
    </div>
  );
}
