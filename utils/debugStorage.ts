import AsyncStorage from '@react-native-async-storage/async-storage';
import asyncStorageConstants from './asyncStorageConstants';

// Debug function to inspect and clear storage
export const debugStorage = async () => {
  console.log('=== Storage Debug ===');
  
  try {
    // Check what's stored for user
    const userRaw = await AsyncStorage.getItem(asyncStorageConstants.user);
    console.log('Raw user data:', userRaw);
    
    // Check what's stored for token
    const tokenRaw = await AsyncStorage.getItem(asyncStorageConstants.accessToken);
    console.log('Raw token data:', tokenRaw);
    
    // Try to parse user data
    if (userRaw) {
      try {
        const userParsed = JSON.parse(userRaw);
        console.log('Parsed user data:', userParsed);
      } catch (e) {
        console.error('Failed to parse user data:', e);
      }
    }
    
  } catch (error) {
    console.error('Debug storage error:', error);
  }
};

// Function to clear all storage
export const clearAllStorage = async () => {
  try {
    await AsyncStorage.clear();
    console.log('Storage cleared successfully');
  } catch (error) {
    console.error('Failed to clear storage:', error);
  }
};

// Function to clear specific keys
export const clearUserData = async () => {
  try {
    await AsyncStorage.multiRemove([
      asyncStorageConstants.user,
      asyncStorageConstants.accessToken
    ]);
    console.log('User data cleared successfully');
  } catch (error) {
    console.error('Failed to clear user data:', error);
  }
};
