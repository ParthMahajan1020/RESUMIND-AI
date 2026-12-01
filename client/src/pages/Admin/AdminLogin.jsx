import { useAdminAuth, useAdminTheme } from '../../context/adminContexts.js';
import UnifiedLogin from '../Auth/UnifiedLogin.jsx';

export const AdminLogin = () => {
  const { login, verifyMfa, resendMfa } = useAdminAuth();
  const { resolvedTheme, setTheme } = useAdminTheme();

  return (
    <UnifiedLogin
      mode="admin"
      onAdminLogin={login}
      onAdminVerifyMfa={verifyMfa}
      onAdminResendMfa={resendMfa}
      resolvedTheme={resolvedTheme}
      onToggleTheme={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    />
  );
};

export default AdminLogin;
