import { AlertTriangle, X } from 'lucide-react';
import type { Task } from '../types/task';

interface DeleteDialogProps {
  task: Task | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteDialog({ task, deleting, onCancel, onConfirm }: DeleteDialogProps) {
  if (!task) return null;

  return (
    <div className="dialog-backdrop delete-backdrop" onMouseDown={() => !deleting && onCancel()}>
      <section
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
          <button className="secondary-button" type="button" onClick={onCancel} disabled={deleting}>إبقاء المهمة</button>
          <button className="danger-button" type="button" onClick={onConfirm} disabled={deleting}>
            {deleting ? <span className="button-spinner dark" /> : 'نعم، احذفها'}
          </button>
        </div>
      </section>
    </div>
  );
}
