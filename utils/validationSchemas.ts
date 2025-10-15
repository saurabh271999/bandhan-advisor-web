import * as yup from 'yup';

// Login validation schema - email only
export const loginSchema = yup.object().shape({
    email: yup
        .string()
        .email('Please enter a valid email address')
        .required('Email address is required'),
    password: yup
        .string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
    role: yup
        .string()
        .oneOf(['agent', 'vendor', 'customer'], 'Invalid role')
        .required('Role is required'),
});

// Vendor login validation schema - only mobile number
export const vendorLoginSchema = yup.object().shape({
    email: yup
        .string()
        .matches(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number')
        .required('Mobile number is required'),
    password: yup
        .string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
    role: yup
        .string()
        .oneOf(['vendor'], 'Invalid role')
        .required('Role is required'),
});

// Phone login validation schema
export const phoneLoginSchema = yup.object().shape({
    phone: yup
        .string()
        .matches(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number')
        .required('Phone number is required'),
    role: yup
        .string()
        .oneOf(['agent', 'vendor', 'customer'], 'Invalid role')
        .required('Role is required'),
});

// OTP validation schema
export const otpSchema = yup.object().shape({
    phone: yup
        .string()
        .matches(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number')
        .required('Phone number is required'),
    otp: yup
        .string()
        .matches(/^\d{6}$/, 'OTP must be 6 digits')
        .required('OTP is required'),
    role: yup
        .string()
        .oneOf(['agent', 'vendor', 'customer'], 'Invalid role')
        .required('Role is required'),
});

// Signup validation schema
export const signupSchema = yup.object().shape({
    name: yup
        .string()
        .min(2, 'Name must be at least 2 characters')
        .max(50, 'Name must be less than 50 characters')
        .required('Name is required'),
    email: yup
        .string()
        .email('Please enter a valid email address')
        .required('Email is required'),
    phone: yup
        .string()
        .matches(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number')
        .required('Phone number is required'),
    password: yup
        .string()
        .min(6, 'Password must be at least 6 characters')
        .matches(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
            'Password must contain at least one uppercase letter, one lowercase letter, and one number'
        )
        .required('Password is required'),
    password_confirmation: yup
        .string()
        .oneOf([yup.ref('password')], 'Passwords do not match')
        .required('Password confirmation is required'),
    role: yup
        .string()
        .oneOf(['vendor', 'customer'], 'Invalid role for signup')
        .required('Role is required'),
});

// Vendor signup validation schema
export const vendorSignupSchema = yup.object().shape({
    userName: yup
        .string()
        .min(2, 'Vendor name must be at least 2 characters')
        .max(50, 'Vendor name must be less than 50 characters')
        .required('Vendor name is required'),
    emailId: yup
        .string()
        .email('Please enter a valid email address')
        .required('Email is required'),
    mobileNumber: yup
        .string()
        .matches(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number')
        .required('Mobile number is required'),
    password: yup
        .string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
    confirmPassword: yup
        .string()
        .oneOf([yup.ref('password')], 'Passwords do not match')
        .required('Password confirmation is required'),
    businessName: yup
        .string()
        .min(2, 'Business name must be at least 2 characters')
        .max(100, 'Business name must be less than 100 characters')
        .required('Business name is required'),
    address: yup
        .string()
        .min(10, 'Address must be at least 10 characters')
        .max(200, 'Address must be less than 200 characters')
        .required('Address is required'),
    pincode: yup
        .string()
        .matches(/^\d{6}$/, 'Please enter a valid 6-digit pincode')
        .required('Pincode is required'),
    aadharCard: yup
        .string()
        .matches(/^\d{12}$/, 'Please enter a valid 12-digit Aadhar number')
        .required('Aadhar card number is required'),
    panCard: yup
        .string()
        .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Please enter a valid PAN number')
        .required('PAN card number is required'),
    businessImage: yup
        .string()
        .optional(),
    description: yup
        .string()
        .max(500, 'Description must be less than 500 characters'),
    // New fields
    categoryId: yup
        .string()
        .required('Please select a category'),
    subcategoryId: yup
        .string()
        .optional(), // Make subcategory optional
    priceList: yup
        .string()
        .min(5, 'Price list must be at least 5 characters')
        .max(1000, 'Price list must be less than 1000 characters')
        .required('Price list is required'),
    aadhaarDoc: yup
        .array()
        .of(yup.string())
        .optional(),
    role: yup
        .string()
        .oneOf(['vendor'], 'Invalid role for vendor signup')
        .required('Role is required'),
});

// Profile update validation schema
export const profileUpdateSchema = yup.object().shape({
    name: yup
        .string()
        .min(2, 'Name must be at least 2 characters')
        .max(50, 'Name must be less than 50 characters'),
    email: yup
        .string()
        .email('Please enter a valid email address'),
    address: yup
        .string()
        .max(200, 'Address must be less than 200 characters'),
});
