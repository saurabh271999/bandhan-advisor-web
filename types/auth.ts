export type UserRole = 'agent' | 'vendor' | 'customer';

export interface User {
    id: string;
    _id?: string;
    name?: string;
    userName?: string;
    fathersName?: string;
    dob?: string;
    email?: string;
    emailId?: string;
    phone?: string;
    mobileNumber?: string;
    alternateNumber?: string;
    role: UserRole;
    profileImage?: string;
    isVerified?: boolean;
    address?: string;
    state?: string;
    district?: string;
    commissioneryName?: string;
    createdAt?: string;
    updatedAt?: string;
    // Additional fields from backend
    select_admin?: string;
    select_agent?: string;
    agentCode?: string;
    vendorsCount?: number;
    isActive?: boolean;
    lastLogin?: string;
    loginAttempts?: number;
    lockUntil?: string;
    joiningDate?: string;
    assignedAgent?: string;
    businessName?: string;
    businessType?: string;
    isOtpVerified?: boolean;
    otp?: string;
    otpExpiresAt?: string;
    location?: {
        type: string;
        coordinates: number[];
    };
}

export interface Agent extends User {
    role: 'agent';
    state?: string;
    district?: string;
    city?: string;
    totalVendors: number;
    totalEarnings: number;
    isOnline: boolean;
}

export interface Vendor extends User {
    role: 'vendor';
    businessName: string;
    businessType: string;
    address: string;
    state: string;
    district: string;
    city: string;
    membershipPlan: 'basic' | 'premium' | 'enterprise';
    membershipExpiry: string;
    totalInquiries: number;
    totalLeads: number;
    isActive: boolean;
    agentId?: string;
}

export interface Customer extends User {
    role: 'customer';
    location?: {
        state: string;
        district: string;
        city: string;
    };
    totalContactsRevealed: number;
    lastActiveAt: string;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
}

export interface LoginCredentials {
    email?: string;
    phone?: string;
    password: string;
    role: UserRole;
}

export interface SignupCredentials {
    name: string;
    email?: string;
    phone: string;
    password: string;
    role: UserRole;
    // Additional fields based on role
    businessName?: string; // for vendors
    businessType?: string; // for vendors
    address?: string; // for vendors
    state?: string; // for agents and vendors
    district?: string; // for agents and vendors
    city?: string; // for agents and vendors
}

export interface OTPVerification {
    phone: string;
    otp: string;
    role: UserRole;
}
