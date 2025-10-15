import { useState, useCallback } from "react";
import apiClient from "./apiClient";
import { Alert } from "react-native";

const useGetQuery = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState();
  const [error, setError] = useState();

  const getQuery = useCallback(async (params) => {
    const {
      url,
      onSuccess = () => {
        console.log("onSuccess function");
      },
      onFail = () => {
        console.log("onFail function");
      },
    } = params;
    setLoading(true);
    try {
      const response = await apiClient.get(url);
      // The API client returns { data: actualResponse }
      const apiData = response.data || response;
      setData(apiData);
      // Pass the full response to onSuccess so it can access both response and response.data
      await onSuccess(response);
      return response;
    } catch (err) {
      onFail(err);
      setError(err);
      Alert.alert(
        "Error",
        err?.error ||
          err?.data?.message ||
          err?.message ||
          err?.error?.message ||
          "An error occurred"
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    getQuery,
    loading,
    setLoading,
    data,
    setData,
    error,
    setError,
  };
};

export default useGetQuery;
