import { useCallback, useState } from 'react';
import apiClient from '../apis/api-client';

interface PostQueryOptions {
    url: string;
    data?: any;
    postData?: any;
    onSuccess?: (data: any) => void;
    onFail?: (error: any) => void;
}

export default function usePostQuery() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const postQuery = useCallback(async (options: PostQueryOptions) => {
        setLoading(true);
        setError(null);

        try {
            const dataToSend = options.postData || options.data;
            const response = await apiClient.post(options.url, dataToSend);

            if (options.onSuccess) {
                options.onSuccess(response);
            }

            return response;
        } catch (err: any) {
            const errorMessage = err.message || 'An error occurred';
            setError(errorMessage);

            if (options.onFail) {
                options.onFail(err);
            }

            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        postQuery,
        loading,
        error,
    };
}
