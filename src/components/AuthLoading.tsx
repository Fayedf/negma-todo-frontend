import { Sparkles } from 'lucide-react';

export function AuthLoading() {
  return (
    <div className="auth-loading-screen" role="status" aria-live="polite" aria-label="جارٍ التحقق من الجلسة">
      <div className="auth-loading-content">
        <div className="brand-mark auth-loading-pulse">
          <Sparkles size={26} strokeWidth={2.2} />
        </div>
        <div className="auth-loading-brand">
          <strong>نَجْمة</strong>
          <span>مساحتك اليومية</span>
        </div>
        <div className="auth-loading-dots">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
