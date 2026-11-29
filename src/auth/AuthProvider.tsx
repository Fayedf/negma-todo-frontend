import React, { useCallback, useEffect, useState } from 'react';
import { authApi } from '../services/authApi';
import type { LoginInput, RegisterInput } from '../types/auth';
import { AuthContext } from './AuthContext';
import { tokenStorage } from './tokenStorage';

export function AuthProvider({
  children,
  onNavigate,
}: {
  children: React.ReactNode;
  onNavigate?: (to: string, replace?: boolean) => void;
}) {
  const [token, setToken] = useState<string | null>(() => tokenStorage.get());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Restore or sync token on initial mount
    const stored = tokenStorage.get();
    setToken(stored);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      tokenStorage.remove();
      setToken(null);
      if (onNavigate) {
        onNavigate('/login', true);
      }
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [onNavigate]);

  const login = useCallback(
    async (input: LoginInput) => {
      const response = await authApi.login({
        email: input.email.trim().toLowerCase(),
        password: input.password,
      });
      tokenStorage.set(response.accessToken);
      setToken(response.accessToken);
      if (onNavigate) {
        onNavigate('/', true);
      }
    },
    [onNavigate],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const response = await authApi.register({
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
      });
      // A successful registration automatically signs the user in
      tokenStorage.set(response.accessToken);
      setToken(response.accessToken);
      if (onNavigate) {
        onNavigate('/', true);
      }
    },
    [onNavigate],
  );

  const logout = useCallback(() => {
    tokenStorage.remove();
    setToken(null);
    if (onNavigate) {
      onNavigate('/login', true);
    }
  }, [onNavigate]);

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated: Boolean(token),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
