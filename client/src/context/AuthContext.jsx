import { useState, useEffect, useCallback } from 'react';
import AuthContext from './authContextInstance.js';
import authService from '../services/authService.js';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check authentication session on demand
  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      const data = await authService.getCurrentUser();
      if (data && data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial authentication check on application mount
  useEffect(() => {
    let isMounted = true;

    authService
      .getCurrentUser()
      .then((data) => {
        if (isMounted) {
          setUser(data?.success && data?.user ? data.user : null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setUser(null);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Login handler
  const login = async (credentials) => {
    try {
      const data = await authService.login(credentials);
      if (data && data.success && data.user) {
        setUser(data.user);
        return { success: true, user: data.user };
      }
      return { success: false, message: data?.message || 'Login failed' };
    } catch (error) {
      return {
        success: false,
        message: error.customMessage || 'Login failed. Please check your credentials.',
        errors: error.errors || [],
      };
    }
  };

  // Register handler
  const register = async (userData) => {
    try {
      const data = await authService.register(userData);
      if (data && data.success && data.user) {
        setUser(data.user);
        return { success: true, user: data.user };
      }
      return { success: false, message: data?.message || 'Registration failed' };
    } catch (error) {
      return {
        success: false,
        message: error.customMessage || 'Registration failed. Please try again.',
        errors: error.errors || [],
      };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Continue clearing local state even if server fails
    } finally {
      setUser(null);
    }
  };

  // Update profile handler
  const updateUser = async (profileData) => {
    try {
      const data = await authService.updateProfile(profileData);
      if (data && data.success && data.user) {
        setUser(data.user);
        return { success: true, user: data.user };
      }
      return { success: false, message: data?.message || 'Failed to update profile' };
    } catch (error) {
      return {
        success: false,
        message: error.customMessage || error.message || 'Failed to update profile',
      };
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout,
    updateUser,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
