import {
    clearError,
    loginFailure,
    loginStart,
    loginSuccess,
    logout,
    updateUser
} from '@/redux/slices/userSlice';
import { RootState } from '@/redux/store';
import { LoginCredentials, OTPVerification, SignupCredentials, UserRole } from '@/types/auth';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import apiClient from './apiClient';
import usePostQuery from './usePost';

export const useRoleAuth = () => {
    const dispatch = useDispatch();
    const { user, isAuthenticated, isLoading, error } = useSelector((state: RootState) => state.user);

    // Login hook
    const {
        postQuery: loginPost,
        loading: loginLoading,
        error: loginError,
    } = usePostQuery();

    // Register hook
    const {
        postQuery: registerPost,
        loading: registerLoading,
        error: registerError,
    } = usePostQuery();

    // OTP verification hook
    const {
        postQuery: verifyOTPPost,
        loading: otpLoading,
        error: otpError,
    } = usePostQuery();

    const login = useCallback(async (credentials: LoginCredentials) => {
        dispatch(loginStart());

        try {
            const response = await loginPost({
                url: '/api/v1/auth/login',
                data: credentials,
                onSuccess: async (data: any) => {
                    if (data.token) {
                        await apiClient.setAuthToken(data.token);
                    }
                    dispatch(loginSuccess({ user: data.user, token: data.token }));
                },
                onFail: (error: any) => {
                    dispatch(loginFailure(error.message || 'Login failed'));
                }
            });
            return response;
        } catch (error) {
            dispatch(loginFailure('An unexpected error occurred'));
            throw error;
        }
    }, [loginPost, dispatch]);

    const register = useCallback(async (userData: SignupCredentials) => {
        dispatch(loginStart());

        try {
            const response = await registerPost({
                url: '/api/v1/auth/register',
                data: userData,
                onSuccess: async (data: any) => {
                    if (data.token) {
                        await apiClient.setAuthToken(data.token);
                    }
                    dispatch(loginSuccess({ user: data.user, token: data.token }));
                },
                onFail: (error: any) => {
                    dispatch(loginFailure(error.message || 'Registration failed'));
                }
            });
            return response;
        } catch (error) {
            dispatch(loginFailure('An unexpected error occurred'));
            throw error;
        }
    }, [registerPost, dispatch]);

    const sendOTP = useCallback(async (phone: string, role: UserRole) => {
        try {
            const response = await verifyOTPPost({
                url: '/api/v1/auth/send-otp',
                data: { phone, role },
                onSuccess: (data: any) => {
                    // OTP sent successfully
                },
                onFail: (error: any) => {
                    console.error('OTP send failed:', error);
                }
            });
            return response;
        } catch (error) {
            console.error('OTP send error:', error);
            throw error;
        }
    }, [verifyOTPPost]);

    const verifyOTP = useCallback(async (otpData: OTPVerification) => {
        dispatch(loginStart());

        try {
            const response = await verifyOTPPost({
                url: '/api/v1/auth/verify-otp',
                data: otpData,
                onSuccess: async (data: any) => {
                    if (data.token) {
                        await apiClient.setAuthToken(data.token);
                    }
                    dispatch(loginSuccess({ user: data.user, token: data.token }));
                },
                onFail: (error: any) => {
                    dispatch(loginFailure(error.message || 'OTP verification failed'));
                }
            });
            return response;
        } catch (error) {
            dispatch(loginFailure('An unexpected error occurred'));
            throw error;
        }
    }, [verifyOTPPost, dispatch]);

    const logoutUser = useCallback(async () => {
        try {
            await apiClient.clearAuthToken();
            dispatch(logout());
        } catch (error) {
            console.error('Logout error:', error);
            dispatch(logout()); // Force logout even if API call fails
        }
    }, [dispatch]);

    const updateUserProfile = useCallback((userData: Partial<any>) => {
        dispatch(updateUser(userData));
    }, [dispatch]);

    const clearAuthError = useCallback(() => {
        dispatch(clearError());
    }, [dispatch]);

    // Role-based helpers
    const isAgent = user?.role === 'agent';
    const isVendor = user?.role === 'vendor';
    const isCustomer = user?.role === 'customer';

    const getRoleColor = useCallback((colorScheme: 'light' | 'dark' = 'light') => {
        if (!user) return '#2563EB';

        switch (user.role) {
            case 'agent':
                return colorScheme === 'light' ? '#2563EB' : '#60A5FA';
            case 'vendor':
                return colorScheme === 'light' ? '#7C3AED' : '#A78BFA';
            case 'customer':
                return colorScheme === 'light' ? '#059669' : '#34D399';
            default:
                return '#2563EB';
        }
    }, [user]);

    return {
        // State
        user,
        isAuthenticated,
        isLoading: isLoading || loginLoading || registerLoading || otpLoading,
        error: error || loginError || registerError || otpError,

        // Actions
        login,
        register,
        sendOTP,
        verifyOTP,
        logout: logoutUser,
        updateUser: updateUserProfile,
        clearError: clearAuthError,

        // Role helpers
        isAgent,
        isVendor,
        isCustomer,
        getRoleColor,
    };
};
