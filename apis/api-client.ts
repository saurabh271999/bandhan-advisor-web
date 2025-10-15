import { storageConstants } from "@/constants/storageConstants";
import { clearStorage, getItem } from "@/utils/asyncStorage";
import asyncStorageConstants from "@/utils/asyncStorageConstants";
import logger from "@/utils/logger";
import { logoutUser } from "@/utils/utils";
import axios, { AxiosInstance } from "axios";
import axiosRetry from "axios-retry";
import { Alert } from "react-native";
import { store } from "../redux/store";
import { apiBaseUrl } from "./apis";

const apiInstance = (): AxiosInstance => {
  const api: AxiosInstance = axios.create({
    baseURL: apiBaseUrl,
    timeout: 30000, // Increased to 30 seconds for image uploads
  });

  // Configure retry with shorter delays for OTP operations
  axiosRetry(api, {
    retries: 1, // Reduced retries from 2 to 1
    retryDelay: (retryCount) => {
      return retryCount * 1000;
    },
    retryCondition: (error) => {
      // Only retry on network errors, not on 4xx/5xx responses
      return axiosRetry.isNetworkOrIdempotentRequestError(error);
    }
  });

  api.interceptors.request.use(async (config: any) => {
    // Try vendor token first, then other storage keys
    let accessToken = await getItem(storageConstants.VENDOR_ACCESS_TOKEN);
    if (!accessToken) {
      accessToken = await getItem(storageConstants.ACCESS_TOKEN);
    }
    if (!accessToken) {
      accessToken = await getItem(asyncStorageConstants.accessToken);
    }

    console.log('API Client - Token check:', {
      hasToken: !!accessToken,
      token: accessToken ? 'present' : 'missing',
      tokenLength: accessToken ? accessToken.length : 0
    });

    if (accessToken) {
      // Remove any quotes that might have been added by JSON.stringify
      const cleanToken = accessToken.replace(/^"(.*)"$/, '$1');
      config.headers.authorization = `Bearer ${cleanToken}`;
      console.log('API Client - Authorization header set:', `Bearer ${cleanToken.substring(0, 20)}...`);

      // Debug: Try to decode the JWT token to see what's inside
      try {
        const tokenParts = cleanToken.split('.');
        if (tokenParts.length === 3) {
          const payload = JSON.parse(atob(tokenParts[1]));
          console.log('API Client - JWT Payload:', payload);
          console.log('API Client - JWT contains vendorId:', !!payload.vendorId);
        }
      } catch (e) {
        console.log('API Client - Could not decode JWT token');
      }
    } else {
      console.log('API Client - No token found, request will be unauthorized');
    }

    // Add ngrok-skip-browser-warning header for ngrok tunnels
    if (config.baseURL && config.baseURL.includes('ngrok')) {
      config.headers['ngrok-skip-browser-warning'] = 'true';
    }

    logger.log("REQUEST", config);
    return config;
  });

  api.interceptors.response.use(
    (response: any) => {
      logger.log("RESPONSE", response);
      return response;
    },
    (error: any) => {
      if (error.response?.data?.detail === "Invalid Token") {
        clearStorage();
      }
      if (error.response?.data?.message === "Unauthorized") {
        Alert.alert(
          "Session Expired",
          "Your session has expired. Please login again.",
          [
            {
              text: "OK",
              onPress: () => {
                logoutUser(store?.dispatch);
              },
              style: "cancel",
            },
          ],
          {
            cancelable: false,
            onDismiss: () => { },
          }
        );
      }

      logger.log("ERROR", error.response?.data?.message);
      throw error;
    }
  );

  return api;
};

const apiClient: AxiosInstance = apiInstance();

export default apiClient;