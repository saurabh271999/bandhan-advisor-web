import { apiUrls } from "@/apis/apis";
import { storageConstants } from "@/constants/storageConstants";
import {
  clearError,
  loadUser,
  loginFailure,
  loginStart,
  loginSuccess,
  logout,
  setLoading,
  updateUser,
} from "@/redux/slices/userSlice";
import {
  loadFromStorage,
  removeFromStorage,
  saveToStorage,
} from "@/redux/storageUtils";
import { RootState } from "@/redux/store";
import { UserRole } from "@/types/auth";
import asyncStorageConstants from "@/utils/asyncStorageConstants";
import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import apiClient from "./apiClient";
import usePostQuery from "./post-query.hook";
import useGetQuery from "./useGet";

interface MobileLoginCredentials {
  email?: string;
  phone?: string;
  password?: string;
  role: UserRole;
  // Optional location fields for post-login update
  latitude?: number;
  longitude?: number;
  address?: string;
  location?: {
    type: "Point";
    coordinates: [number, number]; // [lng, lat]
  };
}

interface MobileSignupCredentials {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  role: UserRole;
}

interface VendorSignupCredentials {
  userName: string;
  emailId: string;
  mobileNumber: string;
  password: string;
  confirmPassword: string;
  businessName: string;
  address: string;
  pincode: string;
  aadharCard: string;
  panCard: string;
  businessImage?: string;
  description?: string;
}

interface VendorLoginCredentials {
  emailId: string;
  password: string;
}

interface OTPCredentials {
  phone: string;
  otp: string;
  role: UserRole;
}

export const useMobileAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isLoading, error } = useSelector(
    (state: RootState) => state.user
  );

  // Initialize authentication on app start
  useEffect(() => {
    console.log("useEffect triggered in useMobileAuth");
    initializeAuth();
  }, []);

  const initializeAuth = useCallback(async () => {
    try {
      console.log("🔐 Initializing authentication...");
      const storedUser = await loadFromStorage(storageConstants.USER);
      const storedToken = await loadFromStorage(storageConstants.ACCESS_TOKEN);

      console.log("📦 Stored data:", {
        hasUser: !!storedUser,
        hasToken: !!storedToken,
        userRole: storedUser?.role,
        userId: storedUser?.id,
        userName: storedUser?.name,
      });

      if (storedUser && storedToken) {
        console.log("✅ Found stored user and token");

        // Set token in API client
        await apiClient.setAuthToken(storedToken);
        console.log("🔑 Token set in API client");

        // Load user into Redux store
        dispatch(loadUser({ user: storedUser, token: storedToken }));
        console.log("👤 User loaded into Redux store");

        // Verify token is still valid by fetching user profile
        try {
          console.log("🔍 Validating token with server...");
          const response = (await apiClient.get(
            apiUrls.mobileAuth.getProfile
          )) as any;

          if (response.data?.user) {
            // Update user data if needed
            dispatch(updateUser(response.data.user));
            console.log("✅ Token validated, user data updated");
          } else {
            console.log("⚠️ Invalid response from profile API");
            await clearStoredAuth();
          }
        } catch (error) {
          console.log("❌ Token validation failed:", error);

          // Only clear if it's a 401/403 error (unauthorized)
          if (
            (error as any)?.response?.status === 401 ||
            (error as any)?.response?.status === 403
          ) {
            console.log("🚫 Token is invalid, clearing stored data");
            await clearStoredAuth();
          } else {
            // For other errors (network, server issues), keep user logged in
            console.log("🌐 Network/server error, keeping user logged in");
          }
        }
      } else {
        console.log("❌ No stored user or token found");
        // Ensure Redux state is cleared
        dispatch(loadUser(null));
      }
    } catch (error) {
      console.error("💥 Error initializing auth:", error);
      await clearStoredAuth();
    }
  }, [dispatch]);

  const clearStoredAuth = useCallback(async () => {
    try {
      await apiClient.clearAuthToken();
      await removeFromStorage(storageConstants.USER);
      dispatch(logout());
    } catch (error) {
      console.error("Error clearing stored auth:", error);
    }
  }, [dispatch]);

  // Login hook
  const {
    postQuery: loginPost,
    loading: loginLoading,
    error: loginError,
  } = usePostQuery();

  // Update location hook (separate from profile update)
  const { postQuery: updateLocationPost } = usePostQuery();

  // Signup hook
  const {
    postQuery: signupPost,
    loading: signupLoading,
    error: signupError,
  } = usePostQuery();

  // Send OTP hook
  const {
    postQuery: sendOTPPost,
    loading: sendOTPLoading,
    error: sendOTPError,
  } = usePostQuery();

  // Verify OTP hook
  const {
    postQuery: verifyOTPPost,
    loading: verifyOTPLoading,
    error: verifyOTPError,
  } = usePostQuery();

  // Get profile hook
  const {
    getQuery: getProfileQuery,
    loading: getProfileLoading,
    error: getProfileError,
  } = useGetQuery();

  // Update profile hook
  const {
    postQuery: updateProfilePost,
    loading: updateProfileLoading,
    error: updateProfileError,
  } = usePostQuery();

  // Vendor signup hook
  const {
    postQuery: vendorSignupPost,
    loading: vendorSignupLoading,
    error: vendorSignupError,
  } = usePostQuery();

  // Vendor login hook
  const {
    postQuery: vendorLoginPost,
    loading: vendorLoginLoading,
    error: vendorLoginError,
  } = usePostQuery();

  const mobileLogin = useCallback(
    async (credentials: MobileLoginCredentials) => {
      dispatch(loginStart());

      try {
        const response = await loginPost({
          url: apiUrls.mobileAuth.login,
          postData: credentials,
          onSuccess: async (data: any) => {
            if (data.data?.token && data.data?.user) {
              // Save token and user to storage
              await apiClient.setAuthToken(data.data.token);
              await saveToStorage(storageConstants.USER, data.data.user);

              dispatch(
                loginSuccess({
                  user: data.data.user,
                  token: data.data.token,
                })
              );

              // Best-effort: update agent location after login if coordinates were provided
              try {
                if (
                  credentials?.role === "agent" &&
                  credentials?.latitude !== undefined &&
                  credentials?.longitude !== undefined
                ) {
                  const payload: any = {
                    latitude: credentials.latitude,
                    longitude: credentials.longitude,
                    address: credentials.address,
                    location: credentials.location ?? {
                      type: "Point",
                      coordinates: [
                        Number(credentials.longitude),
                        Number(credentials.latitude),
                      ],
                    },
                  };

                  await updateLocationPost({
                    url: apiUrls.mobileAuth.updateProfile,
                    postData: payload,
                    onSuccess: (locResp: any) => {
                      if (locResp?.data?.user) {
                        dispatch(updateUser(locResp.data.user));
                      }
                    },
                    onFail: () => {
                      /* no-op */
                    },
                  });
                }
              } catch (e) {
                // Do not block login flow on location update failure
              }

              // Ensure loading state is reset
              dispatch(setLoading(false));
            }
          },
          onFail: (error: any) => {
            dispatch(loginFailure(error.message || "Login failed"));
          },
        });
        return response;
      } catch (error) {
        dispatch(loginFailure("An unexpected error occurred"));
        throw error;
      }
    },
    [loginPost, updateLocationPost, dispatch]
  );

  const mobileSignup = useCallback(
    async (userData: MobileSignupCredentials) => {
      dispatch(loginStart());

      try {
        const response = await signupPost({
          url: apiUrls.mobileAuth.signup,
          postData: userData,
          onSuccess: async (data: any) => {
            if (data.data?.token && data.data?.user) {
              // Save token and user to storage
              await apiClient.setAuthToken(data.data.token);
              await saveToStorage(storageConstants.USER, data.data.user);

              dispatch(
                loginSuccess({
                  user: data.data.user,
                  token: data.data.token,
                })
              );
            }
          },
          onFail: (error: any) => {
            dispatch(loginFailure(error.message || "Registration failed"));
          },
        });
        return response;
      } catch (error) {
        dispatch(loginFailure("An unexpected error occurred"));
        throw error;
      }
    },
    [signupPost, dispatch]
  );

  const sendMobileOTP = useCallback(
    async (phone: string, role: UserRole) => {
      try {
        const response = await sendOTPPost({
          url: apiUrls.mobileAuth.sendOtp,
          postData: { phone, role },
          onSuccess: (data: any) => {
            // OTP sent successfully
          },
          onFail: (error: any) => {
            console.error("OTP send failed:", error);
          },
        });
        return response;
      } catch (error) {
        console.error("OTP send error:", error);
        throw error;
      }
    },
    [sendOTPPost]
  );

  const verifyMobileOTP = useCallback(
    async (otpData: OTPCredentials) => {
      dispatch(loginStart());

      try {
        const response = await verifyOTPPost({
          url: apiUrls.mobileAuth.verifyOtp,
          postData: otpData,
          onSuccess: async (data: any) => {
            if (data.data?.token && data.data?.user) {
              // Save token and user to storage
              await apiClient.setAuthToken(data.data.token);
              await saveToStorage(storageConstants.USER, data.data.user);

              dispatch(
                loginSuccess({
                  user: data.data.user,
                  token: data.data.token,
                })
              );
            }
          },
          onFail: (error: any) => {
            dispatch(loginFailure(error.message || "OTP verification failed"));
          },
        });
        return response;
      } catch (error) {
        dispatch(loginFailure("An unexpected error occurred"));
        throw error;
      }
    },
    [verifyOTPPost, dispatch]
  );

  const getMobileProfile = useCallback(async () => {
    try {
      const response = await getProfileQuery({
        url: apiUrls.mobileAuth.getProfile,
        onSuccess: (data: any) => {
          if (data.data?.user) {
            dispatch(updateUser(data.data.user));
          }
        },
        onFail: (error: any) => {
          console.error("Get profile failed:", error);
        },
      });
      return response;
    } catch (error) {
      console.error("Get profile error:", error);
      throw error;
    }
  }, [getProfileQuery, dispatch]);

  const updateMobileProfile = useCallback(
    async (profileData: any) => {
      try {
        const response = await updateProfilePost({
          url: apiUrls.mobileAuth.updateProfile,
          postData: profileData,
          onSuccess: (data: any) => {
            if (data.data?.user) {
              dispatch(updateUser(data.data.user));
            }
          },
          onFail: (error: any) => {
            console.error("Update profile failed:", error);
          },
        });
        return response;
      } catch (error) {
        console.error("Update profile error:", error);
        throw error;
      }
    },
    [updateProfilePost, dispatch]
  );

  // Vendor authentication methods
  const vendorSignup = useCallback(
    async (vendorData: VendorSignupCredentials) => {
      dispatch(loginStart());

      try {
        const response = await vendorSignupPost({
          url: apiUrls.mobileVendor.signup,
          postData: vendorData,
          onSuccess: async (data: any) => {
            console.log("Vendor signup response:", data);
            if (data.token && data.vendor) {
              // Save token and user to storage
              await apiClient.setAuthToken(data.token);
              await saveToStorage(storageConstants.USER, data.vendor);
              await saveToStorage(storageConstants.ACCESS_TOKEN, data.token);

              dispatch(
                loginSuccess({
                  user: data.vendor,
                  token: data.token,
                })
              );
              console.log("Vendor signup successful, user saved to Redux");
            } else {
              console.log(
                "Vendor signup failed - missing token or vendor data:",
                { hasToken: !!data.token, hasVendor: !!data.vendor }
              );
            }
          },
          onFail: (error: any) => {
            dispatch(
              loginFailure(error.message || "Vendor registration failed")
            );
          },
        });
        return response;
      } catch (error) {
        dispatch(
          loginFailure(
            "An unexpected error occurred during vendor registration"
          )
        );
        throw error;
      }
    },
    [vendorSignupPost, dispatch]
  );

  const vendorLogin = useCallback(
    async (credentials: VendorLoginCredentials) => {
      dispatch(loginStart());

      try {
        const response = await vendorLoginPost({
          url: apiUrls.mobileVendor.login,
          postData: credentials,
          onSuccess: async (data: any) => {
            console.log("=== VENDOR LOGIN DEBUG ===");
            console.log("Raw data received in onSuccess:", data);
            console.log("Data type:", typeof data);
            console.log("Data keys:", Object.keys(data || {}));
            console.log("Token exists:", !!data?.token);
            console.log("Vendor exists:", !!data?.vendor);
            console.log("Status:", data?.status);
            console.log("Message:", data?.message);

            if (data && data.token && data.vendor) {
              console.log("✅ Valid data found, proceeding with login...");

              try {
                // Save token and user to storage
                await apiClient.setAuthToken(data.token);
                console.log("✅ Token saved to API client");

                await saveToStorage(storageConstants.USER, data.vendor);
                console.log("✅ User saved to storage");

                await saveToStorage(
                  storageConstants.VENDOR_ACCESS_TOKEN,
                  data.token
                );
                console.log("✅ Token saved to storage (vendor_access_token)");

                // Also save to the other storage keys for compatibility
                await saveToStorage(storageConstants.ACCESS_TOKEN, data.token);
                console.log("✅ Token saved to storage (access_token)");

                await saveToStorage(
                  asyncStorageConstants.accessToken,
                  data.token
                );
                console.log("✅ Token saved to storage (accessToken)");

                dispatch(
                  loginSuccess({
                    user: data.vendor,
                    token: data.token,
                  })
                );
                console.log("✅ Redux state updated with loginSuccess");

                // Ensure loading state is reset
                dispatch(setLoading(false));
                console.log("✅ Loading state set to false");
                console.log("🎉 VENDOR LOGIN COMPLETED SUCCESSFULLY");
              } catch (error) {
                console.error("❌ Error during login process:", error);
                dispatch(loginFailure("Error saving login data"));
              }
            } else {
              console.log("❌ VENDOR LOGIN FAILED - Invalid data structure");
              console.log('Expected: { token: "...", vendor: {...} }');
              console.log("Received data:", data);
              dispatch(loginFailure("Invalid login response format"));
            }
          },
          onFail: (error: any) => {
            console.error("❌ Vendor login API call failed:", error);
            dispatch(loginFailure(error.message || "Vendor login failed"));
          },
        });
        return response;
      } catch (error) {
        console.error("❌ Vendor login unexpected error:", error);
        dispatch(
          loginFailure("An unexpected error occurred during vendor login")
        );
        throw error;
      }
    },
    [vendorLoginPost, dispatch]
  );

  const logoutUser = useCallback(async () => {
    try {
      console.log("Starting logout process...");

      // Clear API client token first
      await apiClient.clearAuthToken();
      console.log("API client token cleared");

      // Remove stored data
      await removeFromStorage(storageConstants.USER);
      await removeFromStorage(storageConstants.ACCESS_TOKEN);
      await removeFromStorage(storageConstants.VENDOR_ACCESS_TOKEN);
      await removeFromStorage(asyncStorageConstants.accessToken);
      console.log("Stored data cleared");

      // Dispatch logout action to clear Redux state
      dispatch(logout());
      console.log("Redux state cleared");

      console.log("Logout completed successfully");
    } catch (error) {
      console.error("Logout error:", error);
      // Force logout even if clearing storage fails
      dispatch(logout());
    }
  }, [dispatch]);

  const clearAuthError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Token refresh mechanism
  const refreshToken = useCallback(async () => {
    try {
      const currentToken = apiClient.getAuthToken();
      if (!currentToken) return false;

      // Try to get user profile to validate token
      const response = (await apiClient.get(
        apiUrls.mobileAuth.getProfile
      )) as any;
      if (response.data?.user) {
        // Token is still valid, update user data
        dispatch(updateUser(response.data.user));
        return true;
      }
      return false;
    } catch (error) {
      // Token is invalid, clear stored data
      await clearStoredAuth();
      return false;
    }
  }, [dispatch, clearStoredAuth]);

  // Role-based helpers
  const isAgent = user?.role === "agent";
  const isVendor = user?.role === "vendor";
  const isCustomer = user?.role === "customer";

  const getRoleColor = useCallback(
    (colorScheme: "light" | "dark" = "light") => {
      if (!user) return "#2563EB";

      switch (user.role) {
        case "agent":
          return colorScheme === "light" ? "#2563EB" : "#60A5FA";
        case "vendor":
          return colorScheme === "light" ? "#7C3AED" : "#A78BFA";
        case "customer":
          return colorScheme === "light" ? "#059669" : "#34D399";
        default:
          return "#2563EB";
      }
    },
    [user]
  );

  return {
    // State
    user,
    isAuthenticated,
    isLoading:
      isLoading ||
      loginLoading ||
      signupLoading ||
      verifyOTPLoading ||
      getProfileLoading ||
      updateProfileLoading ||
      vendorSignupLoading ||
      vendorLoginLoading,
    error:
      error ||
      loginError ||
      signupError ||
      sendOTPError ||
      verifyOTPError ||
      getProfileError ||
      updateProfileError ||
      vendorSignupError ||
      vendorLoginError,

    // Actions
    login: mobileLogin,
    signup: mobileSignup,
    sendOTP: sendMobileOTP,
    verifyOTP: verifyMobileOTP,
    getProfile: getMobileProfile,
    updateProfile: updateMobileProfile,
    logout: logoutUser,
    clearError: clearAuthError,
    refreshToken,
    initializeAuth,

    // Vendor-specific actions
    vendorSignup,
    vendorLogin,

    // Role helpers
    isAgent,
    isVendor,
    isCustomer,
    getRoleColor,

    // Individual loading states
    loginLoading,
    signupLoading,
    sendOTPLoading,
    verifyOTPLoading,
    getProfileLoading,
    updateProfileLoading,
    vendorSignupLoading,
    vendorLoginLoading,
  };
};
