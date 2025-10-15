// export const apiBaseUrl = "https://kalco-backend.vercel.app";
export const apiBaseUrl = "https://13.203.127.118.nip.io";
// export const apiBaseUrl = "https://c0a9a6fb055b.ngrok-free.app";

export const apiUrls = {
  // Upload Documents
  uploadPdf: "/api/v1/documents/upload-pdf",
  uploadImage: "/api/v1/documents/upload-image",
  uploadMedia: "/api/v1/documents/upload-media",

  // Authentication
  auth: {
    login: "/api/v1/auth/login-installer",
    signup: "/api/v1/auth/register-installer",
    logOut: "/api/v1/auth/logout",
    permission: "api/v1/auth/permissions",
    sendOtp: "/api/v1/auth/send-otp",
    verifyOtp: "/api/v1/auth/verify-otp",
    updateLocation: "/api/v1/auth/update-location",
    updateProfile: "/api/v1/users",
  },

  // Mobile Authentication
  mobileAuth: {
    login: "/api/v1/mobile/auth/login",
    signup: "/api/v1/mobile/auth/signup",
    sendOtp: "/api/v1/mobile/auth/send-otp",
    verifyOtp: "/api/v1/mobile/auth/verify-otp",
    getProfile: "/api/v1/mobile/auth/me",
    updateProfile: "/api/v1/mobile/auth/profile",
  },

  // Mobile Vendor Authentication
  mobileVendor: {
    login: "/api/v1/mobile/vendors/login",
    signup: "/api/v1/mobile/vendors/signup",
    getProfile: "/api/v1/mobile/vendors/profile",
    updateProfile: "/api/v1/mobile/vendors/profile",
    changePassword: "/api/v1/mobile/vendors/change-password",
  },

  // Mobile Dashboard
  mobileDashboard: {
    agent: "/api/v1/mobile/dashboard/agent",
    vendor: "/api/v1/mobile/dashboard/vendor",
    customer: "/api/v1/mobile/dashboard/customer",
    vendors: "/api/v1/mobile/dashboard/vendors",
    vendorDetails: "/api/v1/mobile/dashboard/vendors",
  },

  //notificatins
  notifications: {
    getAllNotification: "/api/v1/notifications/getNotifications/",
    markAsRead: "/api/v1/notifications/markAsRead/",
    count: "/api/v1/notifications/getUnreadNotificationCount/",
  },

  // File Upload
  upload: {
    uploadImage: "/api/v1/documents/upload-image",
    uploadPdf: "/api/v1/documents/upload-pdf",
    uploadVideo: "/api/v1/documents/upload-video",
  },

  // Subscription Management
  subscription: {
    getPlans: "/api/v1/subscriptions/plans",
    subscribe: "/api/v1/subscriptions/subscribe",
    getCurrent: "/api/v1/subscriptions/current",
    getHistory: "/api/v1/subscriptions/history",
    cancel: "/api/v1/subscriptions/cancel",
  },

  // Categories
  categories: {
    getCategories: "/api/v1/categories",
    getAllCategories: "/api/v1/categories/all",
    getSubcategories: "/api/v1/categories/subcategories",
    getCategoryById: "/api/v1/categories",
    createCategory: "/api/v1/categories/create",
    updateCategory: "/api/v1/categories",
    deleteCategory: "/api/v1/categories",
    manageCategory: "/api/v1/categories",
    deleteSubcategory: "/api/v1/categories",
  },

  // Vendors
  vendors: {
    getAll: "/api/v1/vendors/all",
    getById: "/api/v1/vendors",
    getStats: "/api/v1/vendors/stats",
    getByAgent: "/api/v1/vendors/by-agent",
    getByAgentCode: "/api/v1/vendors/agent",
    create: "/api/v1/vendors/create",
    update: "/api/v1/vendors",
    delete: "/api/v1/vendors",
    toggleStatus: "/api/v1/vendors",
    verifyDocuments: "/api/v1/vendors",
    assignAgent: "/api/v1/vendors",
    dashboardStats: "/api/v1/vendors/agent-stats",
  },

  // User Management
  users: {
    create: "/api/v1/users/create",
    getAll: "/api/v1/users/all",
    getById: "/api/v1/users",
    update: "/api/v1/users",
    delete: "/api/v1/users",
    getByRole: "/api/v1/users/by-role",
    getStats: "/api/v1/users/stats",
    getAgentTypes: "/api/v1/users/agent/types",
  },
};
