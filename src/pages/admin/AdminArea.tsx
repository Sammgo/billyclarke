import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../lib/auth';

function Gate() {
  const { user, checking } = useAuth();
  const { pathname } = useLocation();
  const onLogin = pathname.replace(/\/$/, '') === '/admin/login';

  if (checking) return <p className="status-note">Checking your session…</p>;
  if (!user && !onLogin) return <Navigate to="/admin/login" replace />;
  if (user && onLogin) return <Navigate to="/admin" replace />;
  return (
    <div className="admin">
      <Outlet />
    </div>
  );
}

export function AdminArea() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
