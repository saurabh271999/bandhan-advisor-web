import { useState, useCallback } from 'react';
import usePostQuery from './usePost';
import apiClient from './apiClient';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Login hook
  const {
    postQuery: loginPost,
    loading: loginLoading,
    error: loginError,
    setError: setLoginError,
  } = usePostQuery();

  // Register hook
  const {
    postQuery: registerPost,
    loading: registerLoading,
    error: registerError,
    setError: setRegisterError,
  } = usePostQuery();

  const login = useCallback(async (credentials) => {
    return await loginPost({
      url: '/api/v1/auth/login',
      data: credentials,
      onSuccess: async (data) => {
        // Store auth token if provided
        if (data.token) {
          await apiClient.setAuthToken(data.token);
        }
        setUser(data.user || data);
        setIsAuthenticated(true);
      },
      onFail: (error) => {
        console.error('Login failed:', error);
      }
    });
  }, [loginPost]);

  const register = useCallback(async (userData) => {
    return await registerPost({
      url: '/api/v1/auth/register',
      data: userData,
      onSuccess: async (data) => {
        // Store auth token if provided
        if (data.token) {
          await apiClient.setAuthToken(data.token);
        }
        setUser(data.user || data);
        setIsAuthenticated(true);
      },
      onFail: (error) => {
        console.error('Registration failed:', error);
      }
    });
  }, [registerPost]);

  const logout = useCallback(async () => {
    // Clear auth token
    await apiClient.clearAuthToken();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const resetLogin = useCallback(() => {
    setLoginError(null);
  }, [setLoginError]);

  const resetRegister = useCallback(() => {
    setRegisterError(null);
  }, [setRegisterError]);

  return {
    // State
    user,
    isAuthenticated,
    
    // Login
    login,
    loginLoading,
    loginError,
    resetLogin,
    
    // Register
    register,
    registerLoading,
    registerError,
    resetRegister,
    
    // Logout
    logout,
  };
};
