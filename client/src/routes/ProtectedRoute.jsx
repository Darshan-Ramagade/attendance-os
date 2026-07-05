import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute() {
  const { teacher, loading } = useAuth();
  if (loading) return <div className="p-8 text-ink-muted">Loading…</div>;
  if (!teacher) return <Navigate to="/login" replace />;
  return <Outlet />;
}