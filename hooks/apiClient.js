import axios from "axios";

// API Client for making HTTP requests
const API_BASE_URL = "https://dfaf08d216f4.ngrok-free.app";

// Storage utilities
const storage = {
  getItem: async (key) => {
    try {
      return global[key] || null;
    } catch (error) {
      console.error("Storage get error:", error);
      return null;
    }
  },

  setItem: async (key, value) => {
    try {
      global[key] = value;
    } catch (error) {
      console.error("Storage set error:", error);
    }
  },

  removeItem: async (key) => {
    try {
      delete global[key];
    } catch (error) {
      console.error("Storage remove error:", error);
    }
  },
};

// Create axios instance with default configuration
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  async (config) => {
    // Add auth token if available
    const token = await storage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error("API Error:", error.response?.data || error.message);

    // Handle different error status codes
    if (error.response?.status === 401) {
      // Handle unauthorized - could clear token here
      storage.removeItem("authToken");
    }

    return Promise.reject(error);
  }
);

const apiClient = {
  async get(url, options = {}) {
    try {
      const response = await axiosInstance.get(url, options);
      return { data: response.data };
    } catch (error) {
      throw this.handleError(error);
    }
  },

  async post(url, data, options = {}) {
    try {
      const response = await axiosInstance.post(url, data, options);
      return { data: response.data };
    } catch (error) {
      throw this.handleError(error);
    }
  },

  async put(url, data, options = {}) {
    try {
      const response = await axiosInstance.put(url, data, options);
      return { data: response.data };
    } catch (error) {
      throw this.handleError(error);
    }
  },

  async patch(url, data, options = {}) {
    try {
      const response = await axiosInstance.patch(url, data, options);
      return { data: response.data };
    } catch (error) {
      throw this.handleError(error);
    }
  },

  async delete(url, options = {}) {
    try {
      const response = await axiosInstance.delete(url, options);
      return { data: response.data };
    } catch (error) {
      throw this.handleError(error);
    }
  },

  handleError(error) {
    const customError = new Error();

    if (error.response) {
      // Server responded with error status
      customError.status = error.response.status;
      customError.data = error.response.data;
      customError.message = error.response.data?.message || error.message;
      customError.error =
        error.response.data?.message ||
        error.response.data?.error ||
        error.message;
    } else if (error.request) {
      // Request was made but no response received
      customError.message = "Network error - no response received";
      customError.error = "Network error";
    } else {
      // Something else happened
      customError.message = error.message;
      customError.error = error.message;
    }

    return customError;
  },

  // Utility methods
  setAuthToken: async (token) => {
    await storage.setItem("authToken", token);
  },

  clearAuthToken: async () => {
    await storage.removeItem("authToken");
  },

  getAuthToken: async () => {
    return await storage.getItem("authToken");
  },
};

export default apiClient;
export { axiosInstance, storage };
