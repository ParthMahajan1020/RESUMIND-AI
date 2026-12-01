import { useState, useEffect, useCallback, useMemo } from 'react';
import adminService from '../services/adminService.js';
import { AdminAuthContext } from './adminContexts.js';

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshAdmin = useCallback(async () => {
    try {
      const res = await adminService.getMe();
      setAdmin(res.data.admin);
      setPermissions(res.data.permissions || []);
    } catch {
      setAdmin(null);
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService
      .getMe()
      .then((res) => {
        if (!active) return;
        setAdmin(res.data.admin);
        setPermissions(res.data.permissions || []);
      })
      .catch(() => {
        if (!active) return;
        setAdmin(null);
        setPermissions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    const res = await adminService.login(email, password);
    return res.data;
  };

  const verifyMfa = async (mfaChallengeToken, otp) => {
    const res = await adminService.verifyMfa(mfaChallengeToken, otp);
    setAdmin(res.data.admin);
    setPermissions(res.data.permissions || []);
    return res.data;
  };

  const resendMfa = async (mfaChallengeToken) => {
    const res = await adminService.resendMfa(mfaChallengeToken);
    return res.data;
  };

  const logout = async () => {
    try {
      await adminService.logout();
    } finally {
      setAdmin(null);
      setPermissions([]);
    }
  };

  const hasPermission = useCallback(
    (perm) => permissions.includes(perm),
    [permissions]
  );

  const hasRole = useCallback(
    (...roles) => (admin ? roles.includes(admin.role) : false),
    [admin]
  );

  const value = useMemo(
    () => ({
      admin,
      permissions,
      loading,
      isAuthenticated: Boolean(admin),
      hasPermission,
      hasRole,
      login,
      verifyMfa,
      resendMfa,
      logout,
      refreshAdmin
    }),
    [admin, permissions, loading, hasPermission, hasRole, refreshAdmin]
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export default AdminAuthProvider;
