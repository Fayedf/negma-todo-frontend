import { AuthProvider } from './auth/AuthProvider';
import { ProtectedRoute, PublicOnlyRoute } from './auth/ProtectedRoute';
import { useAuth } from './auth/useAuth';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { TodoApp } from './pages/TodoApp';
import { Router, useRouter } from './router/Router';

function AppRoutes() {
  const { path } = useRouter();
  const { token } = useAuth();

  if (path === '/login') {
    return (
      <PublicOnlyRoute>
        <LoginPage />
      </PublicOnlyRoute>
    );
  }

  if (path === '/register') {
    return (
      <PublicOnlyRoute>
        <RegisterPage />
      </PublicOnlyRoute>
    );
  }

  return (
    <ProtectedRoute>
      <TodoApp key={token ?? 'unauthenticated'} />
    </ProtectedRoute>
  );
}

function AppWithAuth() {
  const { navigate } = useRouter();
  return (
    <AuthProvider onNavigate={navigate}>
      <AppRoutes />
    </AuthProvider>
  );
}

export default function App() {
  return (
    <Router>
      <AppWithAuth />
    </Router>
  );
}
