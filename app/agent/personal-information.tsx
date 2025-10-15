import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Shadows,
} from "@/constants/theme";
import { useMobileAuth } from "@/hooks/useMobileAuth";
import { useFileUpload } from "@/hooks/useFileUpload";
import useGetQuery from "@/hooks/useGet";
import usePostQuery from "@/hooks/usePost";
import { apiUrls } from "@/apis/apis";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/matrix";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useRef, useState, useEffect } from "react";
import {
  Animated,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  Clipboard,
} from "react-native";
import usePutQuery from "@/hooks/put-query.hook";

interface PersonalInfo {
  userName: string;
  mobileNumber: string;
  emailId: string;
  address: string;
  profileImage: string | null;
  agentCode?: string;
  fathersName?: string;
  dob?: string;
  alternateNumber?: string;
  state?: string;
  district?: string;
  commissioneryName?: string;
  select_agent?: string;
  vendorsCount?: number;
}

interface ValidationErrors {
  [key: string]: string;
}

export default function PersonalInformationScreen() {
  const { user } = useMobileAuth();
  const {
    uploadImage,
    pickImage,
    takePhoto,
    isUploading: isUploadingImage,
  } = useFileUpload();

  // API hooks
  const {
    getQuery: getUserById,
    loading: getUserLoading,
    error: getUserError,
  } = useGetQuery();

  const {
    putQuery: updateUser,
    loading: updateUserLoading,
    error: updateUserError,
  } = usePutQuery();

  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    userName: "",
    mobileNumber: "",
    emailId: "",
    address: "",
    profileImage: null,
    agentCode: "",
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState<any>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;

  // Fetch user data on component mount
  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Spinning animation for upload
  useEffect(() => {
    if (isUploadingImage) {
      Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      spinAnim.setValue(0);
    }
  }, [isUploadingImage]);

  const fetchUserData = async () => {
    if (!user?.id && !user?._id) {
      console.log("No user ID available");
      // Set some default data to prevent white screen
      setUserData({});
      return;
    }

    try {
      const userId = user.id || user._id;
      const response = await getUserById({
        url: `${apiUrls.users.getById}/${userId}`,
        onSuccess: (response: any) => {
          console.log("API Response:", response);
          // The response structure is: { data: { status: "success", user: {...} } }
          const data = response.data || response;
          if (data.status === "success" && data.user) {
            const userInfo = data.user;
            setUserData(userInfo);
            setPersonalInfo({
              userName: userInfo.userName || "",
              mobileNumber: userInfo.mobileNumber || "",
              emailId: userInfo.emailId || "",
              address: userInfo.address || "",
              profileImage: userInfo.profileImage || null,
              agentCode: userInfo.agentCode || "",
              fathersName: userInfo.fathersName || "",
              dob: userInfo.dob
                ? new Date(userInfo.dob).toISOString().split("T")[0]
                : "",
              alternateNumber: userInfo.alternateNumber || "",
              state: userInfo.state || "",
              district: userInfo.district || "",
              commissioneryName: userInfo.commissioneryName || "",
              select_agent: userInfo.select_agent || "",
              vendorsCount: userInfo.vendorsCount || 0,
            });
          } else {
            console.error("Invalid response structure:", data);
            Alert.alert(
              "Error",
              "Invalid response from server. Please try again."
            );
          }
        },
        onFail: (error: any) => {
          console.error("Failed to fetch user data:", error);
          Alert.alert("Error", "Failed to load user data. Please try again.");
        },
      });
    } catch (error) {
      console.error("Error fetching user data:", error);
      Alert.alert("Error", "Failed to load user data. Please try again.");
    }
  };

  const handleInputChange = (field: keyof PersonalInfo, value: string) => {
    setPersonalInfo((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const clearErrors = (field?: string) => {
    if (field) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    } else {
      setErrors({});
    }
  };

  const copyAgentCode = async () => {
    if (personalInfo.agentCode) {
      await Clipboard.setString(personalInfo.agentCode);
    }
  };

  const handleImageUpload = async () => {
    try {
      const imageUri = await pickImage();
      if (imageUri) {
        const uploadedUrl = await uploadImage(imageUri);
        if (uploadedUrl) {
          setPersonalInfo((prev) => ({ ...prev, profileImage: uploadedUrl }));
          Alert.alert("Success", "Profile image uploaded successfully!");
        }
      }
    } catch (error: any) {
      console.error("Image upload error:", error);
      Alert.alert(
        "Error",
        error.message || "Failed to upload image. Please try again."
      );
    }
  };

  const showImagePickerOptions = () => {
    Alert.alert(
      "Select Profile Image",
      "Choose how you want to add your profile image",
      [
        {
          text: "Camera",
          onPress: async () => {
            try {
              const imageUri = await takePhoto();
              if (imageUri) {
                const uploadedUrl = await uploadImage(imageUri);
                if (uploadedUrl) {
                  setPersonalInfo((prev) => ({
                    ...prev,
                    profileImage: uploadedUrl,
                  }));
                  Alert.alert(
                    "Success",
                    "Profile image uploaded successfully!"
                  );
                }
              }
            } catch (error: any) {
              console.error("Camera error:", error);
              Alert.alert(
                "Error",
                error.message || "Failed to take photo. Please try again."
              );
            }
          },
        },
        {
          text: "Gallery",
          onPress: handleImageUpload,
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };

  const validatePersonalInfo = () => {
    const newErrors: ValidationErrors = {};

    // Required field validations
    if (!personalInfo.userName.trim()) {
      newErrors.userName = "Full name is required";
    } else if (personalInfo.userName.trim().length < 2) {
      newErrors.userName = "Name must be at least 2 characters";
    }

    if (!personalInfo.mobileNumber.trim()) {
      newErrors.mobileNumber = "Mobile number is required";
    } else if (!/^[6-9]\d{9}$/.test(personalInfo.mobileNumber)) {
      newErrors.mobileNumber = "Please enter a valid 10-digit mobile number";
    }

    if (!personalInfo.emailId.trim()) {
      newErrors.emailId = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.emailId)) {
      newErrors.emailId = "Please enter a valid email address";
    }

    if (!personalInfo.address.trim()) {
      newErrors.address = "Address is required";
    } else if (personalInfo.address.trim().length < 10) {
      newErrors.address = "Address must be at least 10 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validatePersonalInfo()) {
      Alert.alert("Validation Error", "Please fill all fields correctly.");
      return;
    }

    if (!userData?.id && !userData?._id) {
      Alert.alert("Error", "User ID not found. Please try again.");
      return;
    }

    try {
      setIsLoading(true);
      const userId = userData.id || userData._id;
      const updatedUserData = {
        userName: personalInfo.userName,
        mobileNumber: personalInfo.mobileNumber,
        emailId: personalInfo.emailId,
        address: personalInfo.address,
        profileImage: personalInfo.profileImage,
      };

      await updateUser({
        url: `${apiUrls.users.update}/${userId}`,
        putData: updatedUserData,
        onSuccess: (response: any) => {
          const data = response.data || response;
          if (data.status === "success" && data.user) {
            setUserData(data.user);
            Alert.alert(
              "Success",
              "Personal information updated successfully!"
            );
            setIsEditing(false);
          } else {
            console.error("Invalid update response structure:", data);
          }
        },
        onFail: (error: any) => {
          console.error("Update failed:", error);
        },
      });
    } catch (error) {
      Alert.alert("Error", "Failed to update information. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (userData) {
      setPersonalInfo({
        userName: userData.userName || "",
        mobileNumber: userData.mobileNumber || "",
        emailId: userData.emailId || "",
        address: userData.address || "",
        profileImage: userData.profileImage || null,
        agentCode: userData.agentCode || "",
        fathersName: userData.fathersName || "",
        dob: userData.dob
          ? new Date(userData.dob).toISOString().split("T")[0]
          : "",
        alternateNumber: userData.alternateNumber || "",
        state: userData.state || "",
        district: userData.district || "",
        commissioneryName: userData.commissioneryName || "",
        select_agent: userData.select_agent || "",
        vendorsCount: userData.vendorsCount || 0,
      });
    }
    clearErrors();
    setIsEditing(false);
  };

  const getRoleInfo = () => {
    if (!user)
      return { color: Colors.light.primary, gradient: ["#2563EB", "#3B82F6"] };

    switch (user.role) {
      case "agent":
        return { color: Colors.light.agent, gradient: ["#2563EB", "#3B82F6"] };
      case "vendor":
        return { color: Colors.light.vendor, gradient: ["#7C3AED", "#8B5CF6"] };
      case "customer":
        return {
          color: Colors.light.customer,
          gradient: ["#059669", "#10B981"],
        };
      default:
        return {
          color: Colors.light.primary,
          gradient: ["#2563EB", "#3B82F6"],
        };
    }
  };

  const roleInfo = getRoleInfo();

  // Show loading state while fetching user data
  if (getUserLoading) {
    return (
      <ThemedView style={styles.container}>
        <LinearGradient
          colors={roleInfo.gradient as [string, string]}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <ThemedText style={styles.headerTitle}>
              Personal Information
            </ThemedText>
            <View style={styles.editButton} />
          </View>
        </LinearGradient>
        <View style={styles.loadingScreenContainer}>
          <Ionicons name="refresh" size={32} color={Colors.light.primary} />
          <ThemedText style={styles.loadingText}>Loading profile...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  // Show fallback if no user data
  if (!userData || Object.keys(userData).length === 0) {
    return (
      <ThemedView style={styles.container}>
        <LinearGradient
          colors={roleInfo.gradient as [string, string]}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <ThemedText style={styles.headerTitle}>
              Personal Information
            </ThemedText>
            <View style={styles.editButton} />
          </View>
        </LinearGradient>
        <View style={styles.loadingScreenContainer}>
          <Ionicons name="person" size={32} color={Colors.light.primary} />
          <ThemedText style={styles.loadingText}>No data available</ThemedText>
          <TouchableOpacity style={styles.retryButton} onPress={fetchUserData}>
            <ThemedText style={styles.retryButtonText}>Retry</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <LinearGradient
        colors={roleInfo.gradient as [string, string]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>
            Personal Information
          </ThemedText>
          {/* <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditing(!isEditing)}
            disabled={isLoading || updateUserLoading}
          >
            <Ionicons
              name={isEditing ? "close" : "create-outline"}
              size={24}
              color="#FFFFFF"
            />
          </TouchableOpacity> */}
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Animated.View
            style={[
              styles.formContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Profile Image Section */}
            <View style={styles.profileImageSection}>
              <View style={styles.profileImageContainer}>
                <View style={styles.profileImageWrapper}>
                  {personalInfo.profileImage ? (
                    <Image
                      source={{ uri: personalInfo.profileImage }}
                      style={styles.profileImage}
                    />
                  ) : (
                    <View style={styles.profileImagePlaceholder}>
                      <Ionicons
                        name="person"
                        size={moderateScale(50)}
                        color={roleInfo.color}
                      />
                    </View>
                  )}

                  {/* Upload Overlay */}
                  {isEditing && (
                    <View style={styles.uploadOverlay}>
                      <TouchableOpacity
                        style={styles.uploadButton}
                        onPress={showImagePickerOptions}
                        disabled={isUploadingImage}
                        activeOpacity={0.8}
                      >
                        {isUploadingImage ? (
                          <View style={styles.uploadingContainer}>
                            <Animated.View
                              style={{
                                transform: [
                                  {
                                    rotate: spinAnim.interpolate({
                                      inputRange: [0, 1],
                                      outputRange: ["0deg", "360deg"],
                                    }),
                                  },
                                ],
                              }}
                            >
                              <Ionicons
                                name="refresh"
                                size={20}
                                color="#FFFFFF"
                                style={styles.uploadingIcon}
                              />
                            </Animated.View>
                            <ThemedText style={styles.uploadingText}>
                              Uploading...
                            </ThemedText>
                          </View>
                        ) : (
                          <View style={styles.uploadContainer}>
                            <Ionicons name="camera" size={20} color="#FFFFFF" />
                            <ThemedText style={styles.uploadText}>
                              Upload
                            </ThemedText>
                          </View>
                        )}
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                {/* Profile Image Info */}
                <View style={styles.profileImageInfo}>
                  <ThemedText style={styles.profileImageTitle}>
                    {isEditing ? "Profile Image" : "Profile Image"}
                  </ThemedText>
                </View>
              </View>
            </View>

            {/* Form Fields */}
            <View style={styles.formFields}>
              <View style={styles.agentInfoContainer}>
                <View style={styles.agentCodeContainer}>
                  <View style={styles.agentCodeHeader}>
                    <Ionicons name="id-card" size={20} color={roleInfo.color} />
                    <ThemedText style={styles.agentCodeLabel}>
                      Employee ID
                    </ThemedText>
                  </View>
                  <TouchableOpacity
                    style={styles.agentCodeValue}
                    onPress={copyAgentCode}
                    activeOpacity={0.7}
                  >
                    <ThemedText style={styles.agentCodeText}>
                      {personalInfo.agentCode}
                    </ThemedText>
                    <Ionicons
                      name="copy"
                      size={16}
                      color={Colors.light.textSecondary}
                    />
                  </TouchableOpacity>
                </View>

                {/* Agent Type and Vendors Count */}
                <View style={styles.agentDetailsRow}>
                  {personalInfo.select_agent && (
                    <View style={styles.agentDetailItem}>
                      <Ionicons
                        name="briefcase"
                        size={16}
                        color={roleInfo.color}
                      />
                      <ThemedText style={styles.agentDetailLabel}>
                        Type:
                      </ThemedText>
                      <ThemedText style={styles.agentDetailValue}>
                        {personalInfo.select_agent}
                      </ThemedText>
                    </View>
                  )}
                </View>
              </View>

              {/* Full Name Field */}
              <View style={styles.inputContainer}>
                <ThemedText style={styles.label}>Full Name *</ThemedText>
                <TextInput
                  style={[styles.input, errors.userName && styles.inputError]}
                  value={personalInfo.userName}
                  onChangeText={(text) => handleInputChange("userName", text)}
                  placeholder="Enter your full name"
                  editable={isEditing}
                  placeholderTextColor={Colors.light.textSecondary}
                />
                {errors.userName && (
                  <ThemedText style={styles.errorText}>
                    {errors.userName}
                  </ThemedText>
                )}
              </View>

              {/* Mobile Number Field */}
              <View style={styles.inputContainer}>
                <ThemedText style={styles.label}>Mobile Number *</ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    errors.mobileNumber && styles.inputError,
                  ]}
                  value={personalInfo.mobileNumber}
                  onChangeText={(text) =>
                    handleInputChange("mobileNumber", text)
                  }
                  placeholder="Enter your mobile number"
                  editable={isEditing}
                  keyboardType="phone-pad"
                  maxLength={12}
                  placeholderTextColor={Colors.light.textSecondary}
                />
                {errors.mobileNumber && (
                  <ThemedText style={styles.errorText}>
                    {errors.mobileNumber}
                  </ThemedText>
                )}
              </View>

              {/* Email Field */}
              <View style={styles.inputContainer}>
                <ThemedText style={styles.label}>Email Address *</ThemedText>
                <TextInput
                  style={[styles.input, errors.emailId && styles.inputError]}
                  value={personalInfo.emailId}
                  onChangeText={(text) => handleInputChange("emailId", text)}
                  placeholder="Enter your email address"
                  editable={isEditing}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor={Colors.light.textSecondary}
                />
                {errors.emailId && (
                  <ThemedText style={styles.errorText}>
                    {errors.emailId}
                  </ThemedText>
                )}
              </View>

              {/* Address Field */}
              <View style={styles.inputContainer}>
                <ThemedText style={styles.label}>Address *</ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    errors.address && styles.inputError,
                  ]}
                  value={personalInfo.address}
                  onChangeText={(text) => handleInputChange("address", text)}
                  placeholder="Enter your complete address"
                  editable={isEditing}
                  multiline
                  numberOfLines={4}
                  placeholderTextColor={Colors.light.textSecondary}
                />
                {errors.address && (
                  <ThemedText style={styles.errorText}>
                    {errors.address}
                  </ThemedText>
                )}
              </View>
            </View>

            {/* Action Buttons */}
            {isEditing && (
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCancel}
                  disabled={isLoading || updateUserLoading}
                >
                  <ThemedText style={styles.cancelButtonText}>
                    Cancel
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.saveButton,
                    (isLoading || updateUserLoading) &&
                      styles.saveButtonDisabled,
                  ]}
                  onPress={handleSave}
                  disabled={isLoading || updateUserLoading}
                >
                  {isLoading || updateUserLoading ? (
                    <View style={styles.loadingContainer}>
                      <Ionicons name="refresh" size={20} color="#FFFFFF" />
                      <ThemedText style={styles.saveButtonText}>
                        Saving...
                      </ThemedText>
                    </View>
                  ) : (
                    <View style={styles.saveButtonContent}>
                      <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                      <ThemedText style={styles.saveButtonText}>
                        Save
                      </ThemedText>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: "#FFFFFF",
    flex: 1,
    textAlign: "center",
    marginHorizontal: 16,
  },
  editButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: verticalScale(30),
  },
  formContainer: {
    backgroundColor: Colors.light.background,
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: verticalScale(20),
    paddingHorizontal: horizontalScale(20),
  },
  profileImageSection: {
    alignItems: "center",
    marginBottom: verticalScale(40),
  },
  profileImageContainer: {
    alignItems: "center",
    width: "100%",
  },
  profileImageWrapper: {
    position: "relative",
    marginBottom: verticalScale(20),
  },
  profileImage: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    backgroundColor: Colors.light.surface,
    borderWidth: 4,
    borderColor: Colors.light.primary,
    ...Shadows.lg,
  },
  profileImagePlaceholder: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    backgroundColor: Colors.light.surface,
    borderWidth: 4,
    borderColor: Colors.light.border,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.lg,
  },
  uploadOverlay: {
    position: "absolute",
    bottom: -5,
    right: -5,
    backgroundColor: Colors.light.background,
    borderRadius: moderateScale(20),
    padding: moderateScale(4),
    ...Shadows.lg,
  },
  uploadButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: moderateScale(16),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    minWidth: moderateScale(80),
    alignItems: "center",
    ...Shadows.sm,
  },
  uploadContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(4),
  },
  uploadText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
  },
  uploadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(4),
  },
  uploadingIcon: {
    // Animation will be handled by the icon itself
  },
  uploadingText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
  },
  profileImageInfo: {
    alignItems: "center",
    paddingHorizontal: horizontalScale(20),
  },
  profileImageTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    marginBottom: verticalScale(4),
  },
  profileImageSubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  formFields: {
    marginBottom: verticalScale(30),
  },
  agentInfoContainer: {
    marginBottom: verticalScale(20),
  },
  agentCodeContainer: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: moderateScale(16),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: Colors.light.border,
    ...Shadows.sm,
  },
  agentDetailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: horizontalScale(12),
  },
  agentDetailItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.md,
    padding: moderateScale(12),
    borderWidth: 1,
    borderColor: Colors.light.border,
    ...Shadows.sm,
  },
  agentDetailLabel: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
    color: Colors.light.textSecondary,
    marginLeft: horizontalScale(6),
    marginRight: horizontalScale(4),
  },
  agentDetailValue: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    flex: 1,
  },
  agentCodeHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  agentCodeLabel: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginLeft: horizontalScale(8),
  },
  agentCodeValue: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  agentCodeText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.light.primary,
    fontFamily: "monospace",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: horizontalScale(12),
  },
  inputContainer: {
    marginBottom: verticalScale(20),
  },
  halfWidth: {
    flex: 1,
  },
  oneThirdWidth: {
    flex: 1,
  },
  label: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: verticalScale(8),
  },
  input: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.md,
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(16),
    fontSize: FontSizes.md,
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
    ...Shadows.sm,
  },
  textArea: {
    height: verticalScale(80),
    textAlignVertical: "top",
  },
  inputError: {
    borderColor: "#DC2626",
    backgroundColor: "#FEF2F2",
  },
  errorText: {
    fontSize: FontSizes.xs,
    color: "#DC2626",
    marginTop: verticalScale(4),
  },
  actionButtons: {
    flexDirection: "row",
    gap: horizontalScale(12),
    marginTop: verticalScale(20),
    marginBottom: verticalScale(30),
  },
  cancelButton: {
    flex: 1,
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(20),
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: Colors.light.textSecondary,
  },
  saveButton: {
    flex: 1,
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(20),
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.light.primary,
    alignItems: "center",
    ...Shadows.sm,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(8),
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(8),
  },
  saveButtonText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
  },
  // Loading screen styles
  loadingScreenContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.light.background,
  },
  loadingText: {
    fontSize: FontSizes.md,
    color: Colors.light.text,
    marginTop: verticalScale(16),
  },
  retryButton: {
    marginTop: verticalScale(20),
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(24),
    backgroundColor: Colors.light.primary,
    borderRadius: BorderRadius.md,
    ...Shadows.sm,
  },
  retryButtonText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
  },
});
