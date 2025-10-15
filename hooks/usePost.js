import { useState, useCallback } from "react";
import apiClient from "./apiClient";
import { Alert } from "react-native";

const usePostQuery = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState();
  const [error, setError] = useState();

  const postQuery = useCallback(async (params) => {
    const {
      url,
      data: requestData = {},
      onSuccess = () => {
        console.log("onSuccess function");
      },
      onFail = () => {
        console.log("onFail function");
      },
    } = params;
    setLoading(true);
    try {
      const { data: apiData = {} } = await apiClient.post(url, requestData);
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
    postQuery,
    loading,
    setLoading,
    data,
    setData,
    error,
    setError,
  };
};

export default usePostQuery;
