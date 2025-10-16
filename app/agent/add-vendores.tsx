import { apiUrls } from "@/apis/apis";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Shadows,
} from "@/constants/theme";
import { useFileUpload } from "@/hooks/useFileUpload";
import useGetQuery from "@/hooks/useGet";
import { useMobileAuth } from "@/hooks/useMobileAuth";
import usePostQuery from "@/hooks/usePost";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/matrix";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface VendorFormData {
  userName: string;
  emailId: string;
  mobileNumber: string;
  password: string;
  confirmPassword: string;
  role: string;
  businessName: string;
  description: string;
  priceList: string;
  address: string;
  pincode: string;
  categoryId: string;
  subcategoryId: string;
  aadharCard: string;
  panCard: string;
  businessImage: string[];
  businessVideos: string[];
  aadhaarDoc: string[];
  agentCode: string;
  isActive: boolean;
}

interface Category {
  _id: string;
  category_name: string;
  subcategories?: Subcategory[];
}

interface Subcategory {
  subcategory_id: string;
  subcategory_name: string;
}

type StatusModalType = "success" | "error";

const isWeb = Platform.OS === "web";

const AddVendorsScreen = () => {
  const { getQuery } = useGetQuery();
  const { postQuery } = usePostQuery();
  const { pickImage, uploadImage, pickVideo, uploadVideo } = useFileUpload();
  const { user } = useMobileAuth();

  const [formData, setFormData] = useState<VendorFormData>({
    userName: "",
    emailId: "",
    mobileNumber: "",
    password: "",
    confirmPassword: "",
    role: "vendor",
    businessName: "",
    description: "",
    priceList: "",
    address: "",
    pincode: "",
    categoryId: "",
    subcategoryId: "",
    aadharCard: "",
    panCard: "",
    businessVideos: [],
    businessImage: [],
    aadhaarDoc: [],
    agentCode: "",
    isActive: true,
  });

  const [errors, setErrors] = useState<Partial<VendorFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showSubcategoryModal, setShowSubcategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );
  const [selectedSubcategory, setSelectedSubcategory] =
    useState<Subcategory | null>(null);
  const [isUploadingBusinessImage, setIsUploadingBusinessImage] =
    useState(false);
  const [isUploadingBusinessVideo, setIsUploadingBusinessVideo] =
    useState(false);
  const [isUploadingAadhaar, setIsUploadingAadhaar] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agentInfo, setAgentInfo] = useState<{
    agentCode: string;
    assignedAgentId: string;
    agentName: string;
  } | null>(null);

  const [modalState, setModalState] = useState({
    isVisible: false,
    type: "success" as StatusModalType,
    title: "",
    message: "",
    onClose: () => {},
  });

  useEffect(() => {
    loadCategories();
    loadAgentInfo();
  }, []);

  useEffect(() => {
    if (user?.agentCode) {
      setFormData((prev) => ({ ...prev, agentCode: user.agentCode || "" }));
    }
  }, [user?.agentCode]);

  const loadCategories = async () => {
    getQuery({
      url: apiUrls.categories.getAllCategories,
      onSuccess: (response: any) => {
        const categoriesData =
          response.data?.categories || response.categories || [];
        setCategories(categoriesData);
      },
      onFail: (error: any) => {
        console.log("Error loading categories:", error);
      },
    });
  };

  const loadAgentInfo = async () => {
    getQuery({
      url: `${apiUrls.users.getById}/${user?.id}`,
      onSuccess: (response: any) => {
        const data = response.data || response;
        if (data.status === "success" && data.user) {
          const userData = data.user;
          setAgentInfo({
            agentCode: userData.agentCode || "",
            assignedAgentId: userData._id || userData.id || "",
            agentName: userData.userName || userData.name || "",
          });
          setFormData((prev) => ({
            ...prev,
            agentCode: userData.agentCode || "",
          }));
        }
      },
      onFail: (error: any) => {
        console.log("Error loading agent info from mobile auth:", error);
        if (user?.agentCode) {
          setAgentInfo({
            agentCode: user.agentCode,
            assignedAgentId: user.id || user._id || "",
            agentName: user.name || user.userName || "",
          });
          setFormData((prev) => ({ ...prev, agentCode: user.agentCode || "" }));
        }
      },
    });
  };

  const handleMobileNumberChange = (text: string) => {
    const numericText = text.replace(/\D/g, "").slice(0, 10);
    updateFormData("mobileNumber", numericText);
  };

  const handleAadhaarChange = (text: string) => {
    const numericText = text.replace(/\D/g, "").slice(0, 12);
    updateFormData("aadharCard", numericText);
  };

  const handlePanCardChange = (text: string) => {
    const upperCaseText = text.toUpperCase().slice(0, 10);
    updateFormData("panCard", upperCaseText);
  };

  const handlePincodeChange = (text: string) => {
    const numericText = text.replace(/\D/g, "").slice(0, 6);
    updateFormData("pincode", numericText);
  };

  const updateFormData = (
    field: keyof VendorFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<VendorFormData> = {};
    if (!formData.userName.trim())
      newErrors.userName = "Vendor name is required";
    if (!formData.emailId.trim()) newErrors.emailId = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailId))
      newErrors.emailId = "Please enter a valid email address";
    if (!formData.mobileNumber.trim())
      newErrors.mobileNumber = "Mobile number is required";
    else if (!/^\d{10}$/.test(formData.mobileNumber.replace(/\D+/g, "")))
      newErrors.mobileNumber = "Please enter exactly 10-digit mobile number";
    if (!formData.password || formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    if (
      formData.confirmPassword &&
      formData.confirmPassword !== formData.password
    )
      newErrors.confirmPassword = "Passwords do not match";
    if (!formData.businessName.trim())
      newErrors.businessName = "Business name is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    if (!formData.pincode.trim()) newErrors.pincode = "Pincode is required";
    else if (!/^[1-9]\d{5}$/.test(formData.pincode))
      newErrors.pincode =
        "Please enter a valid 6-digit pincode (cannot start with 0)";
    if (!formData.categoryId) newErrors.categoryId = "Category is required";
    if (!formData.aadharCard.trim())
      newErrors.aadharCard = "Aadhar card number is required";
    else if (!/^\d{12}$/.test(formData.aadharCard))
      newErrors.aadharCard = "Please enter a valid 12-digit Aadhar number";
    if (!formData.panCard.trim())
      newErrors.panCard = "PAN card number is required";
    else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.panCard))
      newErrors.panCard =
        "Please enter a valid PAN card number (e.g., ABCDE1234F)";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      console.log("Validation Error");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        userName: formData.userName.trim(),
        emailId: formData.emailId.trim().toLowerCase(),
        mobileNumber: formData.mobileNumber.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword || undefined,
        role: "vendor",
        businessName: formData.businessName.trim(),
        priceList: formData.priceList?.trim() || "",
        address: formData.address.trim(),
        pincode: formData.pincode.trim(),
        description: formData.description?.trim() || "",
        categoryId: formData.categoryId,
        subcategoryId: formData.subcategoryId || undefined,
        aadharCard: formData.aadharCard.trim(),
        panCard: formData.panCard.trim().toUpperCase(),
        businessImage: formData.businessImage,
        businessVideos: formData.businessVideos,
        aadhaarDoc: formData.aadhaarDoc,
        agentCode: formData.agentCode?.trim() || "",
        assignedAgent: agentInfo?.assignedAgentId || "",
        isActive: formData.isActive,
        status: "approved",
      };
      postQuery({
        url: apiUrls.vendors.create,
        postData: payload,
        onSuccess: (response: any) => {
          setModalState({
            isVisible: true,
            type: "success",
            title: "Success!",
            message: "Vendor has been added successfully.",
            onClose: () => {
              setModalState({ ...modalState, isVisible: false });
              router.back();
            },
          });
        },
        onFail: (error: any) => {
          const errorMessage =
            error?.response?.data?.message || "Failed to create vendor";
          setModalState({
            isVisible: true,
            type: "error",
            title: "Submission Failed",
            message: errorMessage,
            onClose: () => setModalState({ ...modalState, isVisible: false }),
          });
        },
      });
    } catch (error) {
      setModalState({
        isVisible: true,
        type: "error",
        title: "An Error Occurred",
        message: "Failed to save vendor details. Please try again.",
        onClose: () => setModalState({ ...modalState, isVisible: false }),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    setFormData((prev) => ({ ...prev, categoryId: category._id }));
    setSubcategories(category.subcategories || []);
    setSelectedSubcategory(null);
    setFormData((prev) => ({ ...prev, subcategoryId: "" }));
    setShowCategoryModal(false);
  };

  const handleSubcategorySelect = (subcategory: Subcategory) => {
    setSelectedSubcategory(subcategory);
    setFormData((prev) => ({
      ...prev,
      subcategoryId: subcategory.subcategory_id,
    }));
    setShowSubcategoryModal(false);
  };

  const handleImageUpload = async (type: "business" | "aadhaar") => {
    try {
      const imageUri = await pickImage();
      if (imageUri) {
        if (type === "business") setIsUploadingBusinessImage(true);
        else setIsUploadingAadhaar(true);

        console.log("Starting image upload for type:", type, "URI:", imageUri);
        const uploadedUrl = await uploadImage(imageUri);
        console.log("Image upload successful, URL:", uploadedUrl);

        if (type === "business") {
          setFormData((prev) => ({
            ...prev,
            businessImage: [...prev.businessImage, uploadedUrl],
          }));
        } else {
          setFormData((prev) => ({
            ...prev,
            aadhaarDoc: [...prev.aadhaarDoc, uploadedUrl],
          }));
        }
      }
    } catch (error: any) {
      console.error("Image upload error:", error);
      setModalState({
        isVisible: true,
        type: "error",
        title: "Upload Failed",
        message: error?.message || "Failed to upload image. Please try again.",
        onClose: () => setModalState({ ...modalState, isVisible: false }),
      });
    } finally {
      setIsUploadingBusinessImage(false);
      setIsUploadingAadhaar(false);
    }
  };

  const removeImage = (field: keyof VendorFormData, index: number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((_, i) => i !== index),
    }));
  };

  const handleVideoUpload = async (type: "business") => {
    try {
      const videoUri = await pickVideo();
      if (videoUri) {
        setIsUploadingBusinessVideo(true);

        console.log("Starting video upload for type:", type, "URI:", videoUri);
        const uploadedUrl = await uploadVideo(videoUri);
        console.log("Video upload successful, URL:", uploadedUrl);

        if (type === "business") {
          setFormData((prev) => ({
            ...prev,
            businessVideos: [...prev.businessVideos, uploadedUrl],
          }));
        }
      }
    } catch (error: any) {
      console.error("Video upload error:", error);
      setModalState({
        isVisible: true,
        type: "error",
        title: "Upload Failed",
        message: error?.message || "Failed to upload video. Please try again.",
        onClose: () => setModalState({ ...modalState, isVisible: false }),
      });
    } finally {
      setIsUploadingBusinessVideo(false);
    }
  };

  const handleDocumentUpload = (type: string) => {
    if (type === "Business Videos") {
      if (isWeb) {
        // For web, directly trigger video upload
        handleVideoUpload("business");
      } else {
        Alert.alert("Upload Video", `Upload ${type} video`, [
          { text: "Cancel", style: "cancel" },
          { text: "Camera", onPress: () => handleVideoUpload("business") },
          { text: "Gallery", onPress: () => handleVideoUpload("business") },
        ]);
      }
    } else {
      if (type === "Aadhaar Document" && formData.aadhaarDoc.length >= 2) {
        Alert.alert(
          "Limit Reached",
          "You can upload maximum 2 Aadhaar documents"
        );
        return;
      }

      if (isWeb) {
        // For web, directly trigger image upload
        handleImageUpload(type === "Business Images" ? "business" : "aadhaar");
      } else {
        Alert.alert("Upload Document", `Upload ${type} document`, [
          { text: "Cancel", style: "cancel" },
          {
            text: "Camera",
            onPress: () =>
              handleImageUpload(
                type === "Business Images" ? "business" : "aadhaar"
              ),
          },
          {
            text: "Gallery",
            onPress: () =>
              handleImageUpload(
                type === "Business Images" ? "business" : "aadhaar"
              ),
          },
        ]);
      }
    }
  };

  const getInputIcon = (field: keyof VendorFormData) => {
    const icons: Record<string, string> = {
      userName: "person-outline",
      emailId: "mail-outline",
      mobileNumber: "call-outline",
      password: "lock-closed-outline",
      confirmPassword: "lock-closed-outline",
      businessName: "business-outline",
      address: "location-outline",
      pincode: "map-outline",
      aadharCard: "card-outline",
      panCard: "document-text-outline",
      priceList: "pricetag-outline",
      description: "document-text-outline",
    };
    return icons[field] || "text-outline";
  };

  const renderInputField = (
    label: string,
    field: keyof VendorFormData,
    placeholder: string,
    keyboardType: "default" | "email-address" | "numeric" = "default",
    required: boolean = true,
    secureTextEntry: boolean = false,
    customOnChangeText?: (text: string) => void,
    isPasswordField?: boolean,
    showPassword?: boolean,
    onTogglePassword?: () => void
  ) => (
    <View style={styles.inputGroup}>
      <ThemedText style={styles.inputLabel}>
        {label} {required && <ThemedText style={styles.required}>*</ThemedText>}
      </ThemedText>
      <View style={styles.inputContainer}>
        <View style={styles.inputIconLeft}>
          <Ionicons
            name={getInputIcon(field) as any}
            size={20}
            color={errors[field] ? "#EF4444" : Colors.light.textSecondary}
          />
        </View>
        <TextInput
          style={[
            styles.textInput,
            errors[field] && styles.textInputError,
            isPasswordField && styles.passwordInput,
          ]}
          placeholder={placeholder}
          placeholderTextColor={Colors.light.textSecondary}
          value={formData[field] as string}
          onChangeText={
            customOnChangeText || ((value) => updateFormData(field, value))
          }
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === "email-address" ? "none" : "words"}
          secureTextEntry={isPasswordField ? !showPassword : secureTextEntry}
        />
        {isPasswordField && (
          <TouchableOpacity style={styles.eyeIcon} onPress={onTogglePassword}>
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color={Colors.light.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {errors[field] && (
        <ThemedText style={styles.errorText}>{errors[field]}</ThemedText>
      )}
    </View>
  );

  const renderSelectField = (
    label: string,
    field: keyof VendorFormData,
    placeholder: string,
    selectedItem: any,
    onPress: () => void,
    required: boolean = true
  ) => (
    <View style={styles.inputGroup}>
      <ThemedText style={styles.inputLabel}>
        {label} {required && <ThemedText style={styles.required}>*</ThemedText>}
      </ThemedText>
      <TouchableOpacity
        style={[styles.selectInput, errors[field] && styles.textInputError]}
        onPress={onPress}
      >
        <ThemedText
          style={[styles.selectText, !selectedItem && styles.placeholderText]}
        >
          {selectedItem
            ? selectedItem.category_name ||
              selectedItem.subcategory_name ||
              selectedItem.userName
            : placeholder}
        </ThemedText>
        <Ionicons
          name="chevron-down"
          size={20}
          color={Colors.light.textSecondary}
        />
      </TouchableOpacity>
      {errors[field] && (
        <ThemedText style={styles.errorText}>{errors[field]}</ThemedText>
      )}
    </View>
  );

  const renderDocumentUpload = (
    label: string,
    field: keyof VendorFormData,
    type: string
  ) => {
    const isArrayField = Array.isArray(formData[field]);
    const fieldValue = formData[field] as string | string[];
    return (
      <View style={styles.inputGroup}>
        <ThemedText style={styles.inputLabel}>
          {label}{" "}
          {isArrayField ? (
            <ThemedText style={styles.required}>*</ThemedText>
          ) : null}
        </ThemedText>
        {isArrayField && fieldValue.length > 0 && (
          <View style={styles.imagePreviewContainer}>
            {(fieldValue as string[]).map((url, index) => (
              <View key={index} style={styles.imagePreviewItem}>
                {type === "Business Videos" ? (
                  <View style={styles.videoPreviewContainer}>
                    <Image
                      source={{ uri: url }}
                      style={styles.imagePreview}
                      resizeMode="cover"
                    />
                    <View style={styles.playIconOverlay}>
                      <Ionicons name="play-circle" size={60} color="#FFFFFF" />
                    </View>
                  </View>
                ) : (
                  <Image
                    source={{ uri: url }}
                    style={styles.imagePreview}
                    resizeMode="cover"
                  />
                )}
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(field, index)}
                >
                  <Ionicons name="close-circle" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
        <TouchableOpacity
          style={[
            styles.documentUpload,
            type === "Aadhaar Document" &&
              fieldValue.length >= 2 &&
              styles.documentUploadDisabled,
          ]}
          onPress={() => handleDocumentUpload(type)}
          disabled={
            isUploadingBusinessImage ||
            isUploadingBusinessVideo ||
            isUploadingAadhaar ||
            (type === "Aadhaar Document" && fieldValue.length >= 2)
          }
        >
          {type === "Business Videos" && isUploadingBusinessVideo ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="small" color="#FF6B35" />
              <ThemedText style={styles.loaderText}>
                Uploading business video...
              </ThemedText>
            </View>
          ) : type === "Business Images" && isUploadingBusinessImage ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="small" color="#3B82F6" />
              <ThemedText style={styles.loaderText}>
                Uploading business image...
              </ThemedText>
            </View>
          ) : type === "Aadhaar Document" && isUploadingAadhaar ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="small" color="#10B981" />
              <ThemedText style={styles.loaderText}>
                Uploading document...
              </ThemedText>
            </View>
          ) : (
            <Ionicons
              name="cloud-upload-outline"
              size={24}
              color={Colors.light.primary}
            />
          )}
          <ThemedText
            style={[
              styles.uploadText,
              type === "Aadhaar Document" &&
                fieldValue.length >= 2 &&
                styles.uploadTextDisabled,
            ]}
          >
            {type === "Business Videos" && isUploadingBusinessVideo
              ? ""
              : type === "Business Images" && isUploadingBusinessImage
              ? ""
              : type === "Aadhaar Document" && isUploadingAadhaar
              ? ""
              : type === "Aadhaar Document" && fieldValue.length >= 2
              ? "Maximum 2 Aadhaar Documents reached"
              : isArrayField
              ? fieldValue.length > 0
                ? `Add more ${type} (${fieldValue.length})`
                : `Upload ${type}`
              : fieldValue
              ? "Document Uploaded"
              : `Upload ${type}`}
          </ThemedText>
        </TouchableOpacity>
      </View>
    );
  };

  const renderCategoryModal = () => (
    <Modal
      visible={showCategoryModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowCategoryModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <ThemedText style={styles.modalTitle}>Select Category</ThemedText>
            <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
              <Ionicons name="close" size={24} color={Colors.light.text} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={categories}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.modalItem}
                onPress={() => handleCategorySelect(item)}
              >
                <ThemedText style={styles.modalItemText}>
                  {item.category_name}
                </ThemedText>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.light.textSecondary}
                />
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );

  const renderSubcategoryModal = () => (
    <Modal
      visible={showSubcategoryModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowSubcategoryModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <ThemedText style={styles.modalTitle}>
              Select Subcategory
            </ThemedText>
            <TouchableOpacity onPress={() => setShowSubcategoryModal(false)}>
              <Ionicons name="close" size={24} color={Colors.light.text} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={subcategories}
            keyExtractor={(item) => item.subcategory_id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.modalItem}
                onPress={() => handleSubcategorySelect(item)}
              >
                <ThemedText style={styles.modalItemText}>
                  {item.subcategory_name}
                </ThemedText>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.light.textSecondary}
                />
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );

  const renderStatusModal = () => {
    const isSuccess = modalState.type === "success";
    const iconName = isSuccess ? "checkmark-circle" : "alert-circle";
    const iconColor = isSuccess ? "#10B981" : "#EF4444";
    const buttonColor = isSuccess
      ? ["#10B981", "#059669"]
      : ["#EF4444", "#DC2626"];

    return (
      <Modal
        visible={modalState.isVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={modalState.onClose}
      >
        <View style={styles.statusModalOverlay}>
          <View style={styles.statusModalContainer}>
            <View
              style={[
                styles.statusModalIconContainer,
                { borderColor: iconColor },
              ]}
            >
              <Ionicons name={iconName} size={60} color={iconColor} />
            </View>
            <ThemedText style={styles.statusModalTitle}>
              {modalState.title}
            </ThemedText>
            <ThemedText style={styles.statusModalMessage}>
              {modalState.message}
            </ThemedText>
            <TouchableOpacity
              onPress={modalState.onClose}
              style={styles.statusModalButton}
            >
              <LinearGradient
                colors={buttonColor as [string, string]}
                style={styles.statusModalButtonGradient}
              >
                <ThemedText style={styles.statusModalButtonText}>OK</ThemedText>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderSection = (
    icon: string,
    title: string,
    children: React.ReactNode
  ) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIconContainer}>
          <Ionicons name={icon as any} size={24} color={Colors.light.primary} />
        </View>
        <ThemedText style={styles.sectionTitle}>{title}</ThemedText>
      </View>
      {children}
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <LinearGradient
        colors={["#2563EB", "#3B82F6"]}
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
          <ThemedText style={styles.headerTitle}>Add New Vendor</ThemedText>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            isWeb && styles.webScrollContent,
          ]}
        >
          <View style={isWeb && styles.webFormContainer}>
            {renderSection(
              "person-circle",
              "Personal Information",
              <>
                {renderInputField(
                  "Vendor Name",
                  "userName",
                  "Enter user's full name"
                )}
                {renderInputField(
                  "Email Address",
                  "emailId",
                  "Enter email address",
                  "email-address"
                )}
                {renderInputField(
                  "Mobile Number",
                  "mobileNumber",
                  "Enter 10-digit mobile number",
                  "numeric",
                  true,
                  false,
                  handleMobileNumberChange
                )}
                {renderInputField(
                  "Password",
                  "password",
                  "Enter password",
                  "default",
                  true,
                  true,
                  undefined,
                  true,
                  showPassword,
                  () => setShowPassword(!showPassword)
                )}
                {renderInputField(
                  "Confirm Password",
                  "confirmPassword",
                  "Confirm password",
                  "default",
                  false,
                  true,
                  undefined,
                  true,
                  showConfirmPassword,
                  () => setShowConfirmPassword(!showConfirmPassword)
                )}
              </>
            )}

            {renderSection(
              "business",
              "Business Information",
              <>
                {renderInputField(
                  "Business Name",
                  "businessName",
                  "Business name"
                )}
                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>
                    Business Description
                  </ThemedText>
                  <View style={styles.textAreaContainer}>
                    <View style={styles.textAreaIconLeft}>
                      <Ionicons
                        name="document-text-outline"
                        size={20}
                        color={Colors.light.textSecondary}
                      />
                    </View>
                    <TextInput
                      style={[styles.textInput, styles.textArea]}
                      placeholder="Describe the business..."
                      placeholderTextColor={Colors.light.textSecondary}
                      value={formData.description}
                      onChangeText={(value) =>
                        updateFormData("description", value)
                      }
                      multiline
                      textAlignVertical="top"
                    />
                  </View>
                </View>
                {renderInputField(
                  "Address",
                  "address",
                  "Enter complete address"
                )}
                {renderInputField(
                  "Pincode",
                  "pincode",
                  "Enter 6-digit pincode",
                  "numeric",
                  true,
                  false,
                  handlePincodeChange
                )}
                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>List Price</ThemedText>
                  <View style={styles.textAreaContainer}>
                    <View style={styles.textAreaIconLeft}>
                      <Ionicons
                        name="pricetag-outline"
                        size={20}
                        color={Colors.light.textSecondary}
                      />
                    </View>
                    <TextInput
                      style={[styles.textInput]}
                      placeholder="Add price"
                      placeholderTextColor={Colors.light.textSecondary}
                      value={formData.priceList}
                      onChangeText={(value) =>
                        updateFormData("priceList", value)
                      }
                    />
                  </View>
                </View>
              </>
            )}

            {renderSection(
              "card",
              "Document Information",
              <>
                {renderInputField(
                  "Aadhar Card Number",
                  "aadharCard",
                  "Enter 12-digit Aadhaar number",
                  "numeric",
                  true,
                  false,
                  handleAadhaarChange
                )}
                {renderInputField(
                  "PAN Card Number",
                  "panCard",
                  "Enter PAN number (ABCDE1234F)",
                  "default",
                  true,
                  false,
                  handlePanCardChange
                )}
              </>
            )}

            {renderSection(
              "list",
              "Category Selection",
              <>
                {renderSelectField(
                  "Category",
                  "categoryId",
                  "Select category",
                  selectedCategory,
                  () => setShowCategoryModal(true)
                )}
                {selectedCategory &&
                  renderSelectField(
                    "Subcategory",
                    "subcategoryId",
                    "Select subcategory (optional)",
                    selectedSubcategory,
                    () => setShowSubcategoryModal(true),
                    false
                  )}
              </>
            )}

            {renderSection(
              "document-attach",
              "Document Upload",
              <>
                {renderDocumentUpload(
                  "Aadhaar Document",
                  "aadhaarDoc",
                  "Aadhaar Document"
                )}
                {renderDocumentUpload(
                  "Business Images",
                  "businessImage",
                  "Business Images"
                )}
                {renderDocumentUpload(
                  "Business Videos",
                  "businessVideos",
                  "Business Videos"
                )}
              </>
            )}

            <View style={styles.submitContainer}>
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  isSubmitting && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={isSubmitting}
              >
                <LinearGradient
                  colors={
                    isSubmitting
                      ? ["#9CA3AF", "#6B7280"]
                      : ["#2563EB", "#3B82F6"]
                  }
                  style={styles.submitGradient}
                >
                  {isSubmitting ? (
                    <View style={styles.loadingContainer}>
                      <Ionicons name="refresh" size={20} color="#FFFFFF" />
                      <ThemedText style={styles.submitText}>
                        Adding Vendor...
                      </ThemedText>
                    </View>
                  ) : (
                    <View style={styles.submitContent}>
                      <Ionicons name="add-circle" size={20} color="#FFFFFF" />
                      <ThemedText style={styles.submitText}>
                        Add Vendor
                      </ThemedText>
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {renderCategoryModal()}
      {renderSubcategoryModal()}
      {renderStatusModal()}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: isWeb ? 30 : 50,
    paddingBottom: 20,
    paddingHorizontal: isWeb ? 24 : 20,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    ...(isWeb && {
      maxWidth: 1200,
      width: "100%",
      alignSelf: "center",
    }),
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: isWeb ? 20 : FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
  },
  placeholder: { width: 40 },
  content: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: isWeb ? 0 : horizontalScale(15),
    paddingBottom: isWeb ? 60 : verticalScale(40),
  },
  webScrollContent: {
    alignItems: "center",
    paddingTop: 20,
  },
  webFormContainer: {
    maxWidth: 800,
    width: "100%",
    paddingHorizontal: 24,
  },
  section: {
    marginTop: isWeb ? 32 : verticalScale(24),
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: isWeb ? 24 : moderateScale(20),
    ...Shadows.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: isWeb ? 24 : verticalScale(20),
  },
  sectionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.background,
    justifyContent: "center",
    alignItems: "center",
    marginRight: isWeb ? 16 : horizontalScale(12),
  },
  sectionTitle: {
    fontSize: isWeb ? 18 : FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
  },
  inputGroup: {
    marginBottom: isWeb ? 20 : verticalScale(16),
  },
  inputLabel: {
    fontSize: isWeb ? 15 : FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.light.text,
    marginBottom: isWeb ? 10 : verticalScale(8),
  },
  required: { color: "#EF4444" },
  inputContainer: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
  },
  textInput: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: isWeb ? 20 : horizontalScale(20),
    paddingVertical: isWeb ? 14 : verticalScale(17),
    paddingLeft: isWeb ? 50 : horizontalScale(50),
    fontSize: isWeb ? 15 : FontSizes.md,
    color: Colors.light.text,
    backgroundColor: Colors.light.background,
    flex: 1,
  },
  inputIconLeft: {
    position: "absolute",
    left: isWeb ? 16 : horizontalScale(16),
    top: isWeb ? 14 : verticalScale(12),
    zIndex: 1,
  },
  passwordInput: {
    paddingRight: isWeb ? 50 : horizontalScale(50),
  },
  eyeIcon: {
    position: "absolute",
    right: isWeb ? 16 : horizontalScale(16),
    top: isWeb ? 14 : verticalScale(12),
    zIndex: 1,
  },
  textInputError: { borderColor: "#EF4444" },
  textAreaContainer: {
    position: "relative",
    flexDirection: "row",
    alignItems: "flex-start",
  },
  textArea: {
    height: isWeb ? 120 : verticalScale(120),
    textAlignVertical: "top",
    paddingLeft: isWeb ? 70 : horizontalScale(70),
    flex: 1,
  },
  textAreaIconLeft: {
    position: "absolute",
    left: isWeb ? 16 : horizontalScale(16),
    top: isWeb ? 14 : verticalScale(12),
    zIndex: 1,
  },
  errorText: {
    fontSize: isWeb ? 13 : FontSizes.sm,
    color: "#EF4444",
    marginTop: isWeb ? 6 : verticalScale(4),
  },
  documentUpload: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.light.primary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: isWeb ? 20 : horizontalScale(16),
    paddingVertical: isWeb ? 16 : verticalScale(16),
    backgroundColor: Colors.light.background,
    borderStyle: "dashed",
  },
  uploadText: {
    flex: 1,
    marginLeft: isWeb ? 16 : horizontalScale(12),
    fontSize: isWeb ? 15 : FontSizes.md,
    color: Colors.light.text,
    textAlign: "center",
  },
  uploadTextDisabled: { color: Colors.light.textSecondary },
  documentUploadDisabled: {
    borderColor: Colors.light.textSecondary,
    backgroundColor: Colors.light.background,
  },
  loaderContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loaderText: {
    fontSize: isWeb ? 14 : FontSizes.sm,
    color: Colors.light.text,
    fontWeight: FontWeights.medium,
  },
  imagePreviewContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: isWeb ? 16 : verticalScale(12),
    gap: isWeb ? 12 : moderateScale(8),
  },
  imagePreviewItem: {
    position: "relative",
    width: isWeb ? 100 : horizontalScale(80),
    height: isWeb ? 100 : verticalScale(80),
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  imagePreview: { width: "100%", height: "100%" },
  removeImageButton: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 10,
    padding: 2,
  },
  videoPreviewContainer: {
    position: "relative",
    width: "100%",
    height: "100%",
  },
  playIconOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  submitContainer: {
    marginTop: isWeb ? 40 : verticalScale(32),
    marginBottom: isWeb ? 20 : verticalScale(20),
    paddingHorizontal: isWeb ? 0 : horizontalScale(20),
  },
  submitButton: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    ...Shadows.md,
  },
  submitButtonDisabled: { opacity: 0.7 },
  submitGradient: {
    paddingVertical: isWeb ? 18 : verticalScale(18),
    alignItems: "center",
  },
  submitContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  submitText: {
    fontSize: isWeb ? 16 : FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
  },
  selectInput: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: isWeb ? 20 : horizontalScale(16),
    paddingVertical: isWeb ? 14 : verticalScale(12),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.light.background,
  },
  selectText: {
    fontSize: isWeb ? 15 : FontSizes.md,
    color: Colors.light.text,
    flex: 1,
  },
  placeholderText: { color: Colors.light.textSecondary },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: Colors.light.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "70%",
    paddingBottom: 20,
    ...(isWeb && {
      maxWidth: 600,
      alignSelf: "center",
      width: "100%",
      borderRadius: 20,
      marginBottom: "15%",
    }),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  modalTitle: {
    fontSize: isWeb ? 18 : FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    ...(isWeb && {
      cursor: "pointer",
    }),
  },
  modalItemText: {
    fontSize: isWeb ? 15 : FontSizes.md,
    color: Colors.light.text,
    fontWeight: FontWeights.medium,
  },
  statusModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: isWeb ? 24 : horizontalScale(20),
  },
  statusModalContainer: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.xl,
    padding: isWeb ? 32 : moderateScale(24),
    alignItems: "center",
    width: "100%",
    maxWidth: isWeb ? 500 : undefined,
    ...Shadows.lg,
  },
  statusModalIconContainer: {
    width: isWeb ? 120 : 100,
    height: isWeb ? 120 : 100,
    borderRadius: isWeb ? 60 : 50,
    borderWidth: 4,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: isWeb ? 20 : verticalScale(16),
  },
  statusModalTitle: {
    fontSize: isWeb ? 24 : FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    marginBottom: isWeb ? 12 : verticalScale(8),
  },
  statusModalMessage: {
    fontSize: isWeb ? 16 : FontSizes.md,
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginBottom: isWeb ? 28 : verticalScale(24),
  },
  statusModalButton: {
    width: "100%",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  statusModalButtonGradient: {
    paddingVertical: isWeb ? 16 : verticalScale(16),
    alignItems: "center",
    justifyContent: "center",
  },
  statusModalButtonText: {
    fontSize: isWeb ? 16 : FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
  },
});

export default AddVendorsScreen;
