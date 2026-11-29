import React, { useState, type FormEvent } from 'react';
import { CircleAlert, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { Link } from '../router/Router';
import { ApiError } from '../services/httpClient';

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'يرجى إدخال البريد الإلكتروني.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'صيغة البريد الإلكتروني غير صحيحة.';
    }

    if (!password) {
      nextErrors.password = 'يرجى إدخال كلمة المرور.';
    } else if (password.length < 8) {
      nextErrors.password = 'كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.';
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
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(err.fieldErrors);
        setError(err.message || 'يرجى تصحيح الأخطاء الموضحة أدناه.');
      } else {
        setError(err instanceof Error ? err.message : 'تعذّر تسجيل الدخول. حاول مرة أخرى.');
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

        <section className="auth-card" aria-labelledby="login-title">
          <div className="auth-card-header">
            <h1 id="login-title">تسجيل الدخول</h1>
            <p>مرحبًا بعودتك، سجّل دخولك لمتابعة يومك وإنجازاتك.</p>
          </div>

          {error && (
            <div className="form-error" role="alert">
              <CircleAlert size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="auth-form">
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
                placeholder="name@example.com"
                disabled={submitting}
                autoFocus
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
                  autoComplete="current-password"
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
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </label>

            <button
              className="primary-button auth-submit-button"
              type="submit"
              disabled={submitting}
            >
              {submitting ? <span className="button-spinner" /> : 'تسجيل الدخول'}
            </button>
          </form>

          <footer className="auth-switch">
            <span>ليس لديك حساب؟</span>{' '}
            <Link to="/register" className="auth-link">
              أنشئ حسابًا
            </Link>
          </footer>
        </section>
      </div>
    </div>
  );
}
