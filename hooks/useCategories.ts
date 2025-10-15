import { useEffect, useState } from 'react';
import { apiUrls } from '../apis/apis';
import useGetQuery from './useGet';

interface Subcategory {
    subcategory_id: string;
    subcategory_name: string;
    name: string;
    isActive: boolean;
}

interface Category {
    _id: string;
    category_id: string;
    category_name: string;
    name: string;
    isActive: boolean;
    subcategories: Subcategory[];
}

interface CategoriesResponse {
    success: boolean;
    message: string;
    data: {
        categories: Category[];
    };
    categories: Category[];
}

export const useCategories = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const { getQuery, loading: apiLoading, data, error: apiError } = useGetQuery();

    useEffect(() => {
        // Fetch categories on mount
        const fetchCategories = async () => {
            try {
                setLoading(true);
                const result = await getQuery({
                    url: `${apiUrls.categories.getAllCategories}?isActive=true`,
                    onSuccess: (response: any) => {
                        // Handle the response structure
                        if (response && response.data && response.data.categories) {
                            setCategories(response.data.categories);
                        } else if (response && response.categories) {
                            setCategories(response.categories);
                        } else {
                            console.error('No categories found in response:', response);
                        }
                    },
                    onFail: (err: any) => {
                        setError(err?.message || 'Failed to fetch categories');
                    }
                });
            } catch (err) {
                setError('Failed to fetch categories');
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, [getQuery]);

    useEffect(() => {
        if (apiError) {
            setError((apiError as any)?.message || 'Failed to fetch categories');
            setLoading(false);
        }
    }, [apiError]);

    useEffect(() => {
        setLoading(apiLoading);
    }, [apiLoading]);

    const getSubcategoriesByCategoryId = (categoryId: string): Subcategory[] => {
        const category = categories.find(cat => cat._id === categoryId || cat.category_id === categoryId);
        return category?.subcategories?.filter(sub => sub.isActive) || [];
    };

    const getCategoryById = (categoryId: string): Category | undefined => {
        return categories.find(cat => cat._id === categoryId || cat.category_id === categoryId);
    };

    const refetch = () => {
        setLoading(true);
        setError(null);
        // Re-trigger the fetch
        const fetchCategories = async () => {
            try {
                setLoading(true);
                console.log('Refetching categories from URL:', `${apiUrls.categories.getAllCategories}?isActive=true`);
                const result = await getQuery({
                    url: `${apiUrls.categories.getAllCategories}?isActive=true`,
                    onSuccess: (response: any) => {
                        console.log('Refetch Categories API Response:', response);
                        if (response && response.data && response.data.categories) {
                            console.log('Setting categories from response.data.categories:', response.data.categories);
                            setCategories(response.data.categories);
                        } else if (response && response.categories) {
                            console.log('Setting categories from response.categories:', response.categories);
                            setCategories(response.categories);
                        } else {
                            console.error('No categories found in response:', response);
                        }
                    },
                    onFail: (err: any) => {
                        console.error('Categories API Error:', err);
                        setError(err?.message || 'Failed to fetch categories');
                    }
                });
            } catch (err) {
                console.error('Categories fetch error:', err);
                setError('Failed to fetch categories');
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    };

    return {
        categories,
        loading,
        error,
        getSubcategoriesByCategoryId,
        getCategoryById,
        refetch
    };
};
