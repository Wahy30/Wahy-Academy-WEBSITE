import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore, type UserRole } from '@/shared/store/auth.store';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuthStore();
  const location = useLocation();

  // Show spinner while Firebase resolves auth state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F8F6F3]">
        <div className="w-10 h-10 border-4 border-[#0F3D36] border-t-[#C8A97E] rounded-full animate-spin" />
      </div>
    );
  }

  // Not logged in → redirect to login, preserve intended path
  if (!user) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  // Logged in but insufficient role → send home, not back to /dashboard (avoids infinite loop)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
