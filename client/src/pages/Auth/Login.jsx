import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../hooks/useTheme.js';
import UnifiedLogin from './UnifiedLogin.jsx';

export const Login = () => {
  const { login } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <UnifiedLogin
      mode="user"
      onUserLogin={login}
      resolvedTheme={resolvedTheme}
      onToggleTheme={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    />
  );
};

export default Login;
