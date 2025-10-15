import { apiUrls } from '@/apis/apis';
import { storageConstants } from '@/constants/storageConstants';
import { getItem } from '@/utils/asyncStorage';
import { useCallback } from 'react';
import useGetQuery from './get-query.hook';
import usePostQuery from './post-query.hook';

interface PlanFeature {
    listingOnPlatform: boolean;
    contactDetailsVisible: boolean;
    photosUpload: boolean;
    whatsappPromotion: boolean;
    socialMediaPromotion: boolean;
    priorityListing: boolean;
    support: 'basic' | 'standard' | 'dedicated';
}

interface Plan {
    id: string;
    name: string;
    planType: 'basic' | 'standard' | 'premium';
    duration: '3m' | '6m' | '1y';
    price: number;
    durationText: string;
    gst: string;
    popular?: boolean;
    features: PlanFeature;
    recommendation: string;
}

interface Subscription {
    _id: string;
    vendorId: string;
    planId: string;
    planName: string;
    planType: string;
    duration: string;
    price: number;
    status: 'active' | 'expired' | 'cancelled' | 'pending';
    startDate: string;
    endDate: string;
    paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
    paymentMethod?: string;
    transactionId?: string;
    features: PlanFeature;
    isActive: boolean;
    daysRemaining: number;
    createdAt: string;
    updatedAt: string;
}

interface SubscribeRequest {
    planId: string;
    paymentMethod?: string;
    transactionId?: string;
}

export const useSubscription = () => {
    // Get plans hook
    const {
        getQuery: getPlansQuery,
        loading: getPlansLoading,
        error: getPlansError,
    } = useGetQuery();

    // Helper function to get vendor token
    const getVendorToken = useCallback(async () => {
        try {
            const token = await getItem(storageConstants.VENDOR_ACCESS_TOKEN);
            // Remove any quotes that might have been added by JSON.stringify
            const cleanToken = token ? token.replace(/^"(.*)"$/, '$1') : null;
            console.log('useSubscription - Vendor token check:', { hasToken: !!cleanToken, tokenLength: cleanToken ? cleanToken.length : 0 });
            return cleanToken;
        } catch (error) {
            console.error('useSubscription - Error getting vendor token:', error);
            return null;
        }
    }, []);

    // Subscribe to plan hook
    const {
        postQuery: subscribePost,
        loading: subscribeLoading,
        error: subscribeError,
    } = usePostQuery();

    // Get current subscription hook
    const {
        getQuery: getCurrentSubscriptionQuery,
        loading: getCurrentSubscriptionLoading,
        error: getCurrentSubscriptionError,
    } = useGetQuery();

    // Get subscription history hook
    const {
        getQuery: getSubscriptionHistoryQuery,
        loading: getSubscriptionHistoryLoading,
        error: getSubscriptionHistoryError,
    } = useGetQuery();

    // Cancel subscription hook
    const {
        postQuery: cancelSubscriptionPost,
        loading: cancelSubscriptionLoading,
        error: cancelSubscriptionError,
    } = usePostQuery();

    // Get all available plans
    const getPlans = useCallback(async () => {
        try {
            const response = await getPlansQuery({
                url: apiUrls.subscription.getPlans,
                onSuccess: (data: any) => {
                    console.log('Plans fetched successfully:', data);
                },
                onFail: (error: any) => {
                    console.error('Get plans failed:', error);
                }
            });
            console.log('Raw response from useGetQuery:', response);

            // Your API returns: { status: "success", plans: [...] }
            if (response && response.status === "success" && response.plans) {
                return response.plans;
            }

            return [];
        } catch (error) {
            console.error('Get plans error:', error);
            throw error;
        }
    }, [getPlansQuery]);

    // Subscribe to a plan
    const subscribeToPlan = useCallback(async (subscriptionData: SubscribeRequest) => {
        try {
            console.log('=== SUBSCRIPTION HOOK DEBUG ===');
            console.log('Making subscription request to:', apiUrls.subscription.subscribe);
            console.log('Subscription data:', subscriptionData);

            // Check vendor token before making request
            const vendorToken = await getVendorToken();
            if (!vendorToken) {
                throw new Error('Vendor token not found. Please login again.');
            }

            const response = await subscribePost({
                url: apiUrls.subscription.subscribe,
                postData: subscriptionData,
                onSuccess: (data: any) => {
                    console.log('Subscription created successfully:', data);
                },
                onFail: (error: any) => {
                    console.error('Subscribe to plan failed:', error);
                    console.error('Error details:', error.response?.data);
                }
            });

            console.log('Raw subscription response:', response);

            // Your API returns: { status: "success", message: "...", subscription: {...} }
            if (response && response.status === "success") {
                return { subscription: response.subscription };
            }

            return response;
        } catch (error) {
            console.error('Subscribe to plan error:', error);
            throw error;
        }
    }, [subscribePost]);

    // Get current subscription
    const getCurrentSubscription = useCallback(async () => {
        try {
            const response = await getCurrentSubscriptionQuery({
                url: apiUrls.subscription.getCurrent,
                onSuccess: (data: any) => {
                    console.log('Current subscription fetched:', data);
                },
                onFail: (error: any) => {
                    console.error('Get current subscription failed:', error);
                }
            });

            console.log('Raw current subscription response:', response);

            // Your API returns: { status: "success", subscription: {...} } or { message: "No active subscription found", subscription: null }
            if (response && response.status === "success") {
                if (response.subscription) {
                    console.log('✅ Found subscription in response:', response.subscription);
                    return response.subscription;
                }
            }

            console.log('❌ No subscription found in response');
            return null;
        } catch (error) {
            console.error('Get current subscription error:', error);
            throw error;
        }
    }, [getCurrentSubscriptionQuery]);

    // Get subscription history
    const getSubscriptionHistory = useCallback(async () => {
        try {
            const response = await getSubscriptionHistoryQuery({
                url: apiUrls.subscription.getHistory,
                onSuccess: (data: any) => {
                    console.log('Subscription history fetched:', data);
                },
                onFail: (error: any) => {
                    console.error('Get subscription history failed:', error);
                }
            });
            return response;
        } catch (error) {
            console.error('Get subscription history error:', error);
            throw error;
        }
    }, [getSubscriptionHistoryQuery]);

    // Cancel subscription
    const cancelSubscription = useCallback(async () => {
        try {
            const response = await cancelSubscriptionPost({
                url: apiUrls.subscription.cancel,
                data: {},
                onSuccess: (data: any) => {
                    console.log('Subscription cancelled successfully:', data);
                },
                onFail: (error: any) => {
                    console.error('Cancel subscription failed:', error);
                }
            });
            return response;
        } catch (error) {
            console.error('Cancel subscription error:', error);
            throw error;
        }
    }, [cancelSubscriptionPost]);

    return {
        // State
        getPlansLoading,
        subscribeLoading,
        getCurrentSubscriptionLoading,
        getSubscriptionHistoryLoading,
        cancelSubscriptionLoading,

        // Errors
        getPlansError,
        subscribeError,
        getCurrentSubscriptionError,
        getSubscriptionHistoryError,
        cancelSubscriptionError,

        // Actions
        getPlans,
        subscribeToPlan,
        getCurrentSubscription,
        getSubscriptionHistory,
        cancelSubscription,

        // Combined loading state
        isLoading: getPlansLoading || subscribeLoading || getCurrentSubscriptionLoading || getSubscriptionHistoryLoading || cancelSubscriptionLoading,
    };
};

export type { Plan, PlanFeature, SubscribeRequest, Subscription };

