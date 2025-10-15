import { useState, useCallback } from "react";
import apiClient from "./apiClient";
import { Alert } from "react-native";

const useUpdateQuery = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState();
  const [error, setError] = useState();

  const updateQuery = useCallback(async (params) => {
    const {
      url,
      data: requestData = {},
      method = 'PUT', // Can be PUT or PATCH
      onSuccess = () => {
        console.log("onSuccess function");
      },
      onFail = () => {
        console.log("onFail function");
      },
    } = params;
    setLoading(true);
    try {
      const apiMethod = method.toLowerCase() === 'patch' ? apiClient.patch : apiClient.put;
      const { data: apiData = {} } = await apiMethod(url, requestData);
      setData(apiData);
      await onSuccess(apiData);
      return apiData;
    } catch (err) {
      onFail(err);
      setError(err);
      Alert.alert(
        "Error",
        err?.error || err?.data?.message || err?.message || err?.error?.message || "An error occurred"
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    updateQuery,
    loading,
    setLoading,
    data,
    setData,
    error,
    setError,
  };
};

export default useUpdateQuery;
