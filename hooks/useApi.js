import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = 'https://bandhan-backend-five.vercel.app';

// Storage utilities for React Native
const storage = {
  getItem: async (key) => {
    try {
      // In React Native, replace with AsyncStorage
      return global[key] || null;
    } catch (error) {
      console.error('Storage get error:', error);
      return null;
    }
  },
  
  setItem: async (key, value) => {
    try {
      // In React Native, replace with AsyncStorage
      global[key] = value;
    } catch (error) {
      console.error('Storage set error:', error);
    }
  },
  
  removeItem: async (key) => {
    try {
      // In React Native, replace with AsyncStorage
      delete global[key];
    } catch (error) {
      console.error('Storage remove error:', error);
    }
  }
};

// Base API function
const apiRequest = async (endpoint, options = {}) => {
  const {
    method = 'GET',
    body = null,
    headers = {},
    requiresAuth = true,
  } = options;

  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  // Add auth token if required
  if (requiresAuth) {
    const token = await storage.getItem('authToken');
    if (token) {
      defaultHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const config = {
    method,
    headers: defaultHeaders,
  };

  if (body && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type');
    
    let data;
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      throw new Error(data.message || `HTTP Error: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
};

export { apiRequest, storage };
