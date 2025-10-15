/**
 * Bandhan Mobile App Theme System
 * Comprehensive theme for role-based mobile application
 */

import { Platform } from 'react-native';

// Primary Brand Colors
const primaryBlue = '#2563EB';
const primaryPurple = '#7C3AED';
const primaryGreen = '#059669';
const primaryOrange = '#EA580C';

// Secondary Colors
const secondaryBlue = '#3B82F6';
const secondaryPurple = '#8B5CF6';
const secondaryGreen = '#10B981';
const secondaryOrange = '#F97316';

// Neutral Colors
const neutral50 = '#F8FAFC';
const neutral100 = '#F1F5F9';
const neutral200 = '#E2E8F0';
const neutral300 = '#CBD5E1';
const neutral400 = '#94A3B8';
const neutral500 = '#64748B';
const neutral600 = '#475569';
const neutral700 = '#334155';
const neutral800 = '#1E293B';
const neutral900 = '#0F172A';

// Status Colors
const success = '#10B981';
const warning = '#F59E0B';
const error = '#EF4444';
const info = '#3B82F6';

// Role-specific Colors
const agentColor = '#2563EB';
const vendorColor = '#7C3AED';
const customerColor = '#059669';

export const Colors = {
  light: {
    // Primary Colors
    primary: primaryBlue,
    primaryLight: secondaryBlue,
    primaryDark: '#1D4ED8',

    // Secondary Colors
    secondary: primaryPurple,
    secondaryLight: secondaryPurple,
    secondaryDark: '#6D28D9',

    // Accent Colors
    accent: primaryGreen,
    accentLight: secondaryGreen,
    accentDark: '#047857',

    // Warning Colors
    warning: primaryOrange,
    warningLight: secondaryOrange,
    warningDark: '#C2410C',

    // Text Colors
    text: neutral900,
    textSecondary: neutral600,
    textTertiary: neutral500,
    textInverse: '#FFFFFF',

    // Background Colors
    background: '#FFFFFF',
    backgroundSecondary: neutral50,
    backgroundTertiary: neutral100,

    // Surface Colors
    surface: '#FFFFFF',
    surfaceSecondary: neutral50,
    surfaceTertiary: neutral100,

    // Border Colors
    border: neutral200,
    borderSecondary: neutral300,
    borderFocus: primaryBlue,

    // Status Colors
    success: success,
    warning: warning,
    error: error,
    info: info,

    // Role Colors
    agent: agentColor,
    vendor: vendorColor,
    customer: customerColor,

    // Tab Colors
    tabIconDefault: neutral500,
    tabIconSelected: primaryBlue,

    // Icon Colors
    icon: neutral600,
    iconSecondary: neutral500,
    iconTertiary: neutral400,
  },
  dark: {
    // Primary Colors
    primary: secondaryBlue,
    primaryLight: '#60A5FA',
    primaryDark: primaryBlue,

    // Secondary Colors
    secondary: secondaryPurple,
    secondaryLight: '#A78BFA',
    secondaryDark: primaryPurple,

    // Accent Colors
    accent: secondaryGreen,
    accentLight: '#34D399',
    accentDark: primaryGreen,

    // Warning Colors
    warning: secondaryOrange,
    warningLight: '#FB923C',
    warningDark: primaryOrange,

    // Text Colors
    text: '#FFFFFF',
    textSecondary: neutral300,
    textTertiary: neutral400,
    textInverse: neutral900,

    // Background Colors
    background: neutral900,
    backgroundSecondary: neutral800,
    backgroundTertiary: neutral700,

    // Surface Colors
    surface: neutral800,
    surfaceSecondary: neutral700,
    surfaceTertiary: neutral600,

    // Border Colors
    border: neutral600,
    borderSecondary: neutral500,
    borderFocus: secondaryBlue,

    // Status Colors
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#60A5FA',

    // Role Colors
    agent: '#60A5FA',
    vendor: '#A78BFA',
    customer: '#34D399',

    // Tab Colors
    tabIconDefault: neutral400,
    tabIconSelected: secondaryBlue,

    // Icon Colors
    icon: neutral300,
    iconSecondary: neutral400,
    iconTertiary: neutral500,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
};

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
};

export const FontWeights = {
  light: '300' as const,
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Role-based theme helpers
export const getRoleColor = (role: 'agent' | 'vendor' | 'customer', colorScheme: 'light' | 'dark' = 'light') => {
  const colors = Colors[colorScheme];
  switch (role) {
    case 'agent':
      return colors.agent;
    case 'vendor':
      return colors.vendor;
    case 'customer':
      return colors.customer;
    default:
      return colors.primary;
  }
};

// Gradient configurations
export const Gradients = {
  primary: ['#2563EB', '#7C3AED'],
  secondary: ['#7C3AED', '#059669'],
  success: ['#059669', '#10B981'],
  warning: ['#EA580C', '#F97316'],
  agent: ['#2563EB', '#3B82F6'],
  vendor: ['#7C3AED', '#8B5CF6'],
  customer: ['#059669', '#10B981'],
};
