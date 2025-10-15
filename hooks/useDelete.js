import { useState, useCallback } from "react";
import apiClient from "./apiClient";
import { Alert } from "react-native";

const useDeleteQuery = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState();
  const [error, setError] = useState();

  const deleteQuery = useCallback(async (params) => {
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
      const { data: apiData = {} } = await apiClient.delete(url);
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
    deleteQuery,
    loading,
    setLoading,
    data,
    setData,
    error,
    setError,
  };
};

export default useDeleteQuery;
