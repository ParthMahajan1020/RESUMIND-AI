import { Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAdminAuth } from '../../context/adminContexts.js';

export const AdminProtectedRoute = ({
  children,
  guestOnly = false,
  requiredPermission = null,
  allowedRoles = null
}) => {
  const { admin, loading, isAuthenticated, hasPermission, hasRole } = useAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#060913] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-lg border-2 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wide uppercase">
            Verifying Admin Session
          </p>
        </div>
      </div>
    );
  }

  if (guestOnly) {
    if (isAuthenticated) {
      return <Navigate to="/admin" replace />;
    }
    return children;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const roleDenied = allowedRoles && !hasRole(...allowedRoles);
  const permDenied = requiredPermission && !hasPermission(requiredPermission);

  if (roleDenied || permDenied) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#060913] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1120] p-8 text-center shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            Restricted Access
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Your administrator role (<span className="font-mono font-medium">{admin?.role}</span>) does not have permission to access this module.
          </p>
          <a
            href="/admin"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-500 transition-colors"
          >
            Return to Overview
          </a>
        </div>
      </div>
    );
  }

  return children;
};

export default AdminProtectedRoute;
