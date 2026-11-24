import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import Loader from './Loader.jsx';

/**
 * Route protection wrapper
 * @param {ReactNode} children
 * @param {boolean} guestOnly - If true, redirects authenticated users to /dashboard
 */
export const ProtectedRoute = ({ children, guestOnly = false }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullScreen message="Verifying session..." size="lg" />;
  }

  // If page is for guests only (e.g. Login, Register) and user is authenticated
  if (guestOnly && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // If page requires authentication and user is not logged in
  if (!guestOnly && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
