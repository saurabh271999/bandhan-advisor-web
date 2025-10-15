import { apiBaseUrl } from '@/apis/apis';
import { storageConstants } from '@/constants/storageConstants';
import { loadFromStorage, removeFromStorage, saveToStorage } from '@/redux/storageUtils';

const API_BASE_URL = apiBaseUrl;

class ApiClient {
    private baseURL: string;
    private authToken: string | null = null;

    constructor(baseURL: string = API_BASE_URL) {
        this.baseURL = baseURL;
        this.initializeAuth();
    }

    private async initializeAuth() {
        try {
            const token = await loadFromStorage(storageConstants.ACCESS_TOKEN);
            if (token) {
                this.authToken = token;
            }
        } catch (error) {
            console.error('Error initializing auth:', error);
        }
    }

    async setAuthToken(token: string | null) {
        this.authToken = token;
        if (token) {
            await saveToStorage(storageConstants.ACCESS_TOKEN, token);
        } else {
            await removeFromStorage(storageConstants.ACCESS_TOKEN);
        }
    }

    async clearAuthToken() {
        this.authToken = null;
        await removeFromStorage(storageConstants.ACCESS_TOKEN);
    }

    getAuthToken() {
        return this.authToken;
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${this.baseURL}${endpoint}`;

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(options.headers as Record<string, string>),
        };

        if (this.authToken) {
            headers.Authorization = `Bearer ${this.authToken}`;
        }

        const config: RequestInit = {
            ...options,
            headers,
        };

        try {
            const response = await fetch(url, config);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    async get<T>(endpoint: string, options?: RequestInit): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'GET' });
    }

    async post<T>(endpoint: string, data?: any, options?: RequestInit): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'POST',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    async put<T>(endpoint: string, data?: any, options?: RequestInit): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'PUT',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    async delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'DELETE' });
    }
}

export default new ApiClient();
