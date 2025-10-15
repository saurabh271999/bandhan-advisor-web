import { useCallback, useEffect, useState } from 'react';
import { apiUrls } from '../apis/apis';
import useGetQuery from './useGet';

interface Vendor {
    _id: string;
    userName?: string;
    emailId?: string;
    mobileNumber?: string;
    businessName: string;
    businessType?: string;
    servicesOffered?: string;
    priceList?: string;
    address?: string;
    pincode?: string;
    description?: string;
    categoryId?: {
        _id: string;
        category_name: string;
    };
    subcategoryId?: string;
    aadharCard?: string;
    panCard?: string;
    businessImage?: string;
    aadhaarDoc?: string[];
    agentCode?: string;
    isActive: boolean;
    isVerified: boolean;
    status: 'pending' | 'approved' | 'rejected';
    rating: number;
    totalEarnings: number;
    totalOrders: number;
    commissionRate: number;
    documentVerification: {
        aadharVerified: boolean;
        panVerified: boolean;
        businessImageVerified: boolean;
    };
    createdBy?: {
        _id: string;
        userName: string;
        emailId: string;
        mobileNumber: string;
    };
    createdAt: string;
    updatedAt: string;
    joiningDate: string;
    vendorCode?: string;
    fullAddress?: string;
    isFullyVerified: boolean;
}

interface VendorsResponse {
    status: string;
    vendors: Vendor[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalVendors: number;
        vendorsPerPage: number;
    };
}

interface UseVendorsParams {
    page?: number;
    limit?: number;
    search?: string;
    categoryId?: string;
    status?: string;
    verified?: boolean;
}

export const useVendors = (params: UseVendorsParams = {}) => {
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalVendors: 0,
        vendorsPerPage: 10,
    });

    const { getQuery, loading: apiLoading, data, error: apiError } = useGetQuery();

    const fetchVendors = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // Build query parameters
            const queryParams = new URLSearchParams();
            if (params.page) queryParams.append('page', params.page.toString());
            if (params.limit) queryParams.append('limit', params.limit.toString());
            if (params.search) queryParams.append('search', params.search);
            if (params.categoryId) queryParams.append('categoryId', params.categoryId);
            if (params.status) queryParams.append('status', params.status);
            if (params.verified !== undefined) queryParams.append('verified', params.verified.toString());

            const url = `${apiUrls.vendors.getAll}?${queryParams.toString()}`;

            const result = await getQuery({
                url,
                onSuccess: (response: VendorsResponse) => {
                    console.log('API Response received:', response);
                    if (response && response.vendors && Array.isArray(response.vendors)) {
                        setVendors(response.vendors);
                        if (response.pagination) {
                            setPagination(response.pagination);
                        }
                        console.log('Vendors set:', response.vendors.length);
                    } else {
                        console.error('No vendors found in response:', response);
                        setVendors([]);
                    }
                },
                onFail: (err: any) => {
                    console.error('API Error:', err);
                    setError(err?.message || 'Failed to fetch vendors');
                }
            });

            return result;
        } catch (err) {
            setError('Failed to fetch vendors');
            console.error('Error fetching vendors:', err);
        } finally {
            setLoading(false);
        }
    }, [getQuery, params.page, params.limit, params.search, params.categoryId, params.status, params.verified]);

    useEffect(() => {
        fetchVendors();
    }, [fetchVendors]);

    useEffect(() => {
        if (apiError) {
            setError((apiError as any)?.message || 'Failed to fetch vendors');
            setLoading(false);
        }
    }, [apiError]);

    useEffect(() => {
        setLoading(apiLoading);
    }, [apiLoading]);

    const refetch = useCallback(() => {
        setLoading(true);
        setError(null);
        fetchVendors();
    }, [fetchVendors]);

    return {
        vendors,
        loading,
        error,
        pagination,
        refetch,
        fetchVendors,
    };
};

export default useVendors;
