import { tokenStorage } from '../auth/tokenStorage';

const DEFAULT_LOCAL_API_BASE_URL = 'http://localhost:8080/api/v1';

export function resolveApiBaseUrl(rawUrl = import.meta.env.VITE_API_BASE_URL): string {
  const trimmed = (rawUrl || DEFAULT_LOCAL_API_BASE_URL).trim().replace(/\/+$/, '');
  if (!trimmed) {
    return DEFAULT_LOCAL_API_BASE_URL;
  }
  return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`;
}

export const API_BASE_URL = resolveApiBaseUrl();

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;

export function toArabicErrorMessage(error: unknown, fallbackMessage: string): string {
  if (!(error instanceof Error)) {
    return fallbackMessage;
  }

  const msg = error.message.trim();
  if (!msg) {
    return fallbackMessage;
  }

  const lower = msg.toLowerCase();
  if (lower.includes('category not found')) {
    return 'التصنيف المحدد غير موجود. يرجى اختيار تصنيف صالح أو إنشاء تصنيف جديد.';
  }
  if (lower.includes('category') && lower.includes('already exists')) {
    return 'يوجد تصنيف بهذا الاسم بالفعل.';
  }
  if (lower.includes('task not found')) {
    return 'المهمة غير موجودة أو تم حذفها.';
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('load failed')) {
    return 'تعذّر الاتصال بالخادم. يرجى التأكد من تشغيل الخادم والمحاولة مرة أخرى.';
  }

  if (ARABIC_CHAR_REGEX.test(msg)) {
    return msg;
  }

  return fallbackMessage;
}

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  const token = tokenStorage.get();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'تعذّر الاتصال بالخادم. يرجى التأكد من تشغيل خادم Spring Boot وإعدادات CORS.',
      0,
    );
  }

  if (!response.ok) {
    let body: { message?: string; fieldErrors?: Record<string, string> } = {};
    try {
      body = await response.json();
    } catch {
      // Keep the fallback message when the server returns no JSON body.
    }

    const isAuthEndpoint = path.startsWith('/auth/');

    if (response.status === 401 && !isAuthEndpoint) {
      tokenStorage.remove();
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }

    const fallbackMessage =
      response.status === 401
        ? isAuthEndpoint
          ? 'بيانات الاعتماد غير صحيحة. يرجى التحقق من البريد وكلمة المرور.'
          : 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجددًا.'
        : response.status === 404
          ? path.startsWith('/categories')
            ? 'التصنيف غير موجود أو تم حذفه.'
            : 'المهمة غير موجودة أو تم حذفها.'
          : response.status === 409
            ? path.startsWith('/categories')
              ? 'يوجد تصنيف بهذا الاسم بالفعل.'
              : 'البريد الإلكتروني مسجل بالفعل.'
            : response.status >= 500
              ? 'حدث خطأ في الخادم أثناء معالجة الطلب.'
              : 'تعذّر إتمام الطلب. حاول مرة أخرى.';

    throw new ApiError(body.message || fallbackMessage, response.status, body.fieldErrors);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
