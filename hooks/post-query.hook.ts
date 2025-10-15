import { useState } from 'react';
import apiClient from '../apis/api-client';
import logger from '../utils/logger';

const headers = {
  'Content-Type': 'application/json',
};

const usePostQuery = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState();
  const [error, setError] = useState();

  const postQuery = async (params: any) => {
    const {
      url,
      onSuccess = () => {
        logger.log('onSuccess function');
      },
      onFail = () => {
        logger.log('onFail function');
      },
      postData,
    } = params;
    setLoading(true);
    console.log('Starting postQuery with URL:', url);
    console.log('Post data:', postData);

    try {
      const response = await apiClient.post(url, postData, {
        headers,
      });
      console.log('Full API Response received:', response);
      console.log('API Data extracted:', response.data);
      setData(response.data);
      await onSuccess(response.data);
      logger.log(response.data, 'postQuery-success');
      return response.data;
    } catch (err: any) {
      console.log('API Error caught:', err);
      console.log('Error response:', err.response?.data);
      console.log('Error status:', err.response?.status);
      onFail(err);
      logger.log(err, 'postQuery-fail');
      setError(err);
      //   setData();
    } finally {
      console.log('postQuery completed, setting loading to false');
      setLoading(false);
    }
  };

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
