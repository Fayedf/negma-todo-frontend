const TOKEN_KEY = 'nagma_access_token';

export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // localStorage might be unavailable or restricted
    }
  },
  remove(): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // localStorage might be unavailable or restricted
    }
  },
};
