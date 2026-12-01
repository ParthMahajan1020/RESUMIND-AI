import { createContext, useContext } from 'react';

export const AdminThemeContext = createContext({
  theme: 'system',
  resolvedTheme: 'dark',
  setTheme: () => {}
});

export const AdminAuthContext = createContext({
  admin: null,
  permissions: [],
  loading: true,
  isAuthenticated: false,
  hasPermission: () => false,
  hasRole: () => false,
  login: async () => {},
  verifyMfa: async () => {},
  resendMfa: async () => {},
  logout: async () => {},
  refreshAdmin: async () => {}
});

export const useAdminTheme = () => useContext(AdminThemeContext);
export const useAdminAuth = () => useContext(AdminAuthContext);
