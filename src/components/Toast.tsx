import { CheckCircle2, CircleAlert, X } from 'lucide-react';

export interface ToastData {
  type: 'success' | 'error';
  message: string;
}

interface ToastProps {
  toast: ToastData | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  if (!toast) return null;
  const Icon = toast.type === 'success' ? CheckCircle2 : CircleAlert;

  return (
    <div className={`toast ${toast.type}`} role="status" aria-live="polite">
      <Icon size={20} />
      <span>{toast.message}</span>
      <button type="button" onClick={onClose} aria-label="إغلاق التنبيه"><X size={16} /></button>
    </div>
  );
}
