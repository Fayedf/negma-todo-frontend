import React, { useState, type FormEvent } from 'react';
import { CircleAlert, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { Link } from '../router/Router';
import { ApiError } from '../services/httpClient';

export function RegisterPage() {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.fullName = 'يرجى إدخال الاسم الكامل.';
    } else if (trimmedName.length < 3 || trimmedName.length > 120) {
      nextErrors.fullName = 'الاسم الكامل يجب أن يتكون من 3 إلى 120 حرفًا.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'يرجى إدخال البريد الإلكتروني.';
    } else if (trimmedEmail.length > 320) {
      nextErrors.email = 'البريد الإلكتروني طويل جدًا (320 حرفًا كحد أقصى).';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'صيغة البريد الإلكتروني غير صحيحة.';
    }

    if (!password) {
      nextErrors.password = 'يرجى إدخال كلمة المرور.';
    } else if (password.length < 8 || password.length > 72) {
      nextErrors.password = 'كلمة المرور يجب أن تتكون من 8 إلى 72 حرفًا.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(err.fieldErrors);
        setError(err.message || 'يرجى تصحيح الأخطاء الموضحة أدناه.');
      } else {
        setError(err instanceof Error ? err.message : 'تعذّر إنشاء الحساب. حاول مرة أخرى.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout" dir="rtl">
      <div className="auth-container">
        <header className="auth-brand">
          <div className="brand-mark" aria-hidden="true">
            <Sparkles size={25} strokeWidth={2.2} />
          </div>
          <div>
            <strong>نَجْمة</strong>
            <span>مساحتك اليومية</span>
          </div>
        </header>

        <section className="auth-card" aria-labelledby="register-title">
          <div className="auth-card-header">
            <h1 id="register-title">إنشاء حساب</h1>
            <p>ابدأ بتنظيم أولوياتك وخطواتك اليومية بهدوء وتركيز.</p>
          </div>

          {error && (
            <div className="form-error" role="alert">
              <CircleAlert size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="auth-form">
            <label className={`form-field ${fieldErrors.fullName ? 'has-error' : ''}`}>
              <span>الاسم الكامل <b>*</b></span>
              <input
                type="text"
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  if (fieldErrors.fullName) {
                    setFieldErrors((prev) => ({ ...prev, fullName: '' }));
                  }
                }}
                autoComplete="name"
                maxLength={120}
                placeholder="مثال: إبراهيم فايد"
                disabled={submitting}
                autoFocus
              />
              {fieldErrors.fullName && <span className="field-error">{fieldErrors.fullName}</span>}
            </label>

            <label className={`form-field ${fieldErrors.email ? 'has-error' : ''}`}>
              <span>البريد الإلكتروني <b>*</b></span>
              <input
                type="email"
                dir="ltr"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: '' }));
                  }
                }}
                autoComplete="email"
                maxLength={320}
                placeholder="name@example.com"
                disabled={submitting}
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </label>

            <label className={`form-field ${fieldErrors.password ? 'has-error' : ''}`}>
              <span>كلمة المرور <b>*</b></span>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  autoComplete="new-password"
                  maxLength={72}
                  placeholder="••••••••"
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="password-toggle-button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <small className="field-hint">كلمة المرور يجب أن تتكون من 8 إلى 72 حرفًا.</small>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </label>

            <button
              className="primary-button auth-submit-button"
              type="submit"
              disabled={submitting}
            >
              {submitting ? <span className="button-spinner" /> : 'إنشاء الحساب'}
            </button>
          </form>

          <footer className="auth-switch">
            <span>لديك حساب بالفعل؟</span>{' '}
            <Link to="/login" className="auth-link">
              سجّل الدخول
            </Link>
          </footer>
        </section>
      </div>
    </div>
  );
}
