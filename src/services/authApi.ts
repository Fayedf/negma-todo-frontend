import type { AuthResponse, LoginInput, RegisterInput } from '../types/auth';
import { request } from './httpClient';
import { isMockMode } from './taskApi';

const wait = (ms = 350) => new Promise((resolve) => window.setTimeout(resolve, ms));

const mockAuthApi = {
  async register(input: RegisterInput): Promise<AuthResponse> {
    await wait();
    if (!input.fullName || input.fullName.trim().length < 3) {
      throw new Error('الاسم الكامل يجب أن يتكون من 3 أحرف على الأقل.');
    }
    if (!input.email || !input.email.includes('@')) {
      throw new Error('يرجى إدخال بريد إلكتروني صالح.');
    }
    if (!input.password || input.password.length < 8) {
      throw new Error('كلمة المرور يجب أن تكون 8 أحرف على الأقل.');
    }
    return {
      accessToken: `mock-jwt-token-${Date.now()}`,
    };
  },

  async login(input: LoginInput): Promise<AuthResponse> {
    await wait();
    if (!input.email || !input.email.includes('@')) {
      throw new Error('يرجى إدخال بريد إلكتروني صالح.');
    }
    if (!input.password || input.password.length < 8) {
      throw new Error('كلمة المرور يجب أن تكون 8 أحرف على الأقل.');
    }
    return {
      accessToken: `mock-jwt-token-${Date.now()}`,
    };
  },
};

const remoteAuthApi = {
  register: (input: RegisterInput): Promise<AuthResponse> =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
      }),
    }),

  login: (input: LoginInput): Promise<AuthResponse> =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: input.email.trim().toLowerCase(),
        password: input.password,
      }),
    }),
};

export const authApi = isMockMode ? mockAuthApi : remoteAuthApi;
