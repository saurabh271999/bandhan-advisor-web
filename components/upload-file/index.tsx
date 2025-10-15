import { Colors } from "@/constants/Colors";
import { useThemeColor } from "@/hooks/useThemeColor";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/matrix";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Image,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import Toast from "react-native-toast-message";

// Import images for simple design
const images = {
  UploadIcon: require("@/assets/images/upload-icon.png"),
};

export type FileType = "image" | "document" | "all";

export interface UploadedFile {
  uri: string;
  name?: string;
  type?: string;
  size?: number;
}

export interface UploadFileProps {
  // Basic props
  label?: string;
  placeholder?: string;
  files?: UploadedFile[];
  onFilesChange?: (files: UploadedFile[]) => void;

  // Styling props
  containerStyle?: ViewStyle;
  uploadAreaStyle?: ViewStyle;
  labelStyle?: TextStyle;
  placeholderStyle?: TextStyle;
  fileItemStyle?: ViewStyle;
  fileNameStyle?: TextStyle;

  // Behavior props
  disabled?: boolean;
  required?: boolean;
  error?: string;
  maxFiles?: number;
  fileType?: FileType;
  maxFileSize?: number; // in MB
  allowedExtensions?: string[];

  // Upload area props
  uploadText?: string;
  uploadIcon?: React.ReactNode;
  showPreview?: boolean;
  multiple?: boolean;

  // Helper props
  helperText?: string;
  helperTextStyle?: TextStyle;

  // Design variant prop
  useSimpleDesign?: boolean;

  // API Success props
  isUploading?: boolean;
  isUploadSuccess?: boolean;
  uploadSuccessMessage?: string;
  // Callback for auto-upload/capture (for fields like abr capture)
  onCaptureUpload?: (file: UploadedFile) => void;
}

export const UploadFile: React.FC<UploadFileProps> = ({
  label,
  placeholder = "Upload Pre-Handover Report File",
  files = [],
  onFilesChange,
  containerStyle,
  uploadAreaStyle,
  labelStyle,
  placeholderStyle,
  fileItemStyle,
  fileNameStyle,
  disabled = false,
  required = false,
  error,
  maxFiles = 1,
  fileType = "all",
  maxFileSize = 50, // 20MB default
  allowedExtensions = [],
  uploadText = "Upload",
  uploadIcon,
  showPreview = true,
  multiple = false,
  helperText,
  helperTextStyle,
  useSimpleDesign = false, // Default to functional design
  isUploading = false,
  isUploadSuccess = false,
  uploadSuccessMessage = "File uploaded successfully!",
  onCaptureUpload,
}) => {
  const [internalUploading, setInternalUploading] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;

  // Animation for loading spinner
  useEffect(() => {
    let spinAnimation: Animated.CompositeAnimation;
    if (isUploading || internalUploading) {
      spinAnimation = Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      );
      spinAnimation.start();
    } else {
      spinValue.setValue(0);
    }
    return () => {
      if (spinAnimation) {
        spinAnimation.stop();
      }
    };
  }, [isUploading, internalUploading, spinValue]);

  // Auto-trigger upload for simple design when files are selected
  useEffect(() => {
    if (
      useSimpleDesign &&
      files.length > 0 &&
      !isUploadSuccess &&
      !isUploading
    ) {
      onFilesChange?.(files);
    }
  }, [files, useSimpleDesign, isUploadSuccess, isUploading]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // Theme colors
  // Fix: Use a lighter background for dark mode
  const backgroundColor = useThemeColor(
    { light: "#FFFFFF", dark: "#FFFFFF" },
    "background"
  );
  const textColor = useThemeColor(
    { light: "#263238", dark: "#263238" },
    "text"
  );
  const borderColor = useThemeColor(
    { light: "#C4C4C4", dark: "#C4C4C4" },
    "text"
  );
  const errorBorderColor = Colors.OrangePrimary;

  // Validate file size
  const validateFileSize = (file: any): boolean => {
    if (file.size && maxFileSize) {
      const fileSizeInMB = file.size / (1024 * 1024);
      return fileSizeInMB <= maxFileSize;
    }
    return true;
  };

  // Validate file extension
  const validateFileExtension = (fileName: string): boolean => {
    if (allowedExtensions.length === 0) return true;
    const extension = fileName.split(".").pop()?.toLowerCase();
    return extension ? allowedExtensions.includes(extension) : false;
  };

  // Handle file selection from camera
  const handleCameraPress = async () => {
    try {
      setInternalUploading(true);
      const permissionResult =
        await ImagePicker.requestCameraPermissionsAsync();

      if (permissionResult.granted === false) {
        Alert.alert(
          "Permission required",
          "Camera permission is required to take photos"
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const newFile: UploadedFile = {
          uri: result.assets[0].uri,
          name: `photo_${Date.now()}.jpg`,
          type: "image/jpeg",
          size: result.assets[0].fileSize,
        };

        if (validateFileSize(newFile)) {
          const updatedFiles = multiple ? [...files, newFile] : [newFile];
          onFilesChange?.(updatedFiles);
          // If simple design and callback provided, trigger upload for abr capture
          if (useSimpleDesign && onCaptureUpload) {
            onCaptureUpload(newFile);
          }
        } else {
          Toast.show({
            type: "error",
            text1: "File too large",
            text2: `File size must be less than ${maxFileSize}MB`,
            position: "top",
            visibilityTime: 4000,
          });
        }
      }
    } catch (error) {
      console.error("Camera error:", error);
      Alert.alert("Error", "Failed to take photo");
    } finally {
      setInternalUploading(false);
    }
  };

  // Handle file selection from gallery
  const handleGalleryPress = async () => {
    try {
      setInternalUploading(true);
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.granted === false) {
        Alert.alert(
          "Permission required",
          "Gallery permission is required to select photos"
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        allowsMultipleSelection: multiple,
        quality: 0.8,
      });

      if (!result.canceled) {
        const newFiles: UploadedFile[] = result.assets.map((asset) => ({
          uri: asset.uri,
          name: asset.fileName || `image_${Date.now()}.jpg`,
          type: asset.type || "image/jpeg",
          size: asset.fileSize,
        }));

        const validFiles = newFiles.filter((file) => {
          if (!validateFileSize(file)) {
            Toast.show({
              type: "error",
              text1: "File too large",
              text2: `File size must be less than ${maxFileSize}MB`,
              position: "top",
              visibilityTime: 4000,
            });
            return false;
          }
          return true;
        });

        if (validFiles.length > 0) {
          const updatedFiles = multiple
            ? [...files, ...validFiles]
            : validFiles.slice(0, 1);
          onFilesChange?.(updatedFiles.slice(0, maxFiles));
          if (useSimpleDesign && onCaptureUpload) {
            onCaptureUpload(validFiles[0]);
          }
        }
      }
    } catch (error) {
      console.error("Gallery error:", error);
      Alert.alert("Error", "Failed to select from gallery");
    } finally {
      setInternalUploading(false);
    }
  };

  // Handle document selection
  const handleDocumentPress = async () => {
    try {
      setInternalUploading(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
        multiple: multiple,
      });

      if (!result.canceled) {
        const assets = Array.isArray(result.assets)
          ? result.assets
          : [result.assets];

        const newFiles: UploadedFile[] = assets.map((asset) => ({
          uri: asset.uri,
          name: asset.name,
          type: asset.mimeType,
          size: asset.size,
        }));

        const validFiles = newFiles.filter((file) => {
          if (!validateFileSize(file)) {
            Toast.show({
              type: "error",
              text1: "File too large",
              text2: `File size must be less than ${maxFileSize}MB`,
              position: "top",
              visibilityTime: 4000,
            });
            return false;
          }
          if (file.name && !validateFileExtension(file.name)) {
            Toast.show({
              type: "error",
              text1: "Invalid file type",
              text2: `Only ${allowedExtensions.join(", ")} files are allowed`,
              position: "top",
              visibilityTime: 4000,
            });
            return false;
          }
          return true;
        });

        if (validFiles.length > 0) {
          const updatedFiles = multiple
            ? [...files, ...validFiles]
            : validFiles.slice(0, 1);
          onFilesChange?.(updatedFiles.slice(0, maxFiles));
        }
      }
    } catch (error) {
      console.error("Document picker error:", error);
      Alert.alert("Error", "Failed to select document");
    } finally {
      setInternalUploading(false);
    }
  };

  // Show file selection options
  const showFileOptions = () => {
    const options: string[] = [];

    if (fileType === "image" || fileType === "all") {
      options.push("Camera", "Gallery");
    }

    if (fileType === "document" || fileType === "all") {
      options.push("Documents");
    }

    options.push("Cancel");

    // Add icons to option text
    const getOptionText = (option: string) => {
      switch (option) {
        case "Camera":
          return "📸 Camera";
        case "Gallery":
          return "🖼️ Gallery";
        case "Documents":
          return "📄 Documents";
        case "Cancel":
          return "✕ Cancel";
        default:
          return option;
      }
    };

    Alert.alert(
      "Select File",
      "Choose an option to upload file",
      options.map((option) => ({
        text: getOptionText(option),
        onPress: () => {
          switch (option) {
            case "Camera":
              handleCameraPress();
              break;
            case "Gallery":
              handleGalleryPress();
              break;
            case "Documents":
              handleDocumentPress();
              break;
            default:
              break;
          }
        },
        style: option === "Cancel" ? "cancel" : "default",
      })),
      {
        cancelable: true,
        userInterfaceStyle: "light",
      }
    );
  };

  // Remove file
  const removeFile = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    onFilesChange?.(updatedFiles);
  };

  // Get file icon based on type
  const getFileIcon = (file: UploadedFile) => {
    if (file.type?.startsWith("image/")) {
      return "image";
    } else if (file.type?.includes("pdf")) {
      return "document-text";
    } else if (file.type?.includes("video")) {
      return "videocam";
    } else {
      return "document";
    }
  };

  // Format file size
  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return "";
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Label */}
      {label && (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: textColor }, labelStyle]}>
            {label}
          </Text>
        </View>
      )}

      {/* Conditional Upload Area Design */}
      {useSimpleDesign ? (
        // Simple Image Design
        <TouchableOpacity
          style={[
            styles.simpleUploadArea,
            {
              borderColor: error
                ? errorBorderColor
                : files.length > 0
                ? Colors.GreenPrimary || "#28a745"
                : "#D0D0D0",
            },
            uploadAreaStyle,
          ]}
          onPress={showFileOptions}
          disabled={disabled || files.length >= maxFiles}
          activeOpacity={0.7}
        >
          {files.length > 0 && files[0].type?.startsWith("image/") ? (
            // Show preview when file is uploaded and it's an image
            <View style={styles.simpleUploadPreviewContainer}>
              <Image
                source={{ uri: files[0].uri }}
                style={styles.simpleUploadPreview}
                resizeMode="cover"
              />
              <TouchableOpacity
                style={styles.simpleCloseButton}
                onPress={() => removeFile(0)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="close-circle"
                  size={24}
                  color={Colors.OrangePrimary}
                />
              </TouchableOpacity>
              <View style={styles.simpleUploadOverlay}>
                <Text style={styles.simpleUploadOverlayText}>Change</Text>
              </View>
              <Text style={styles.simpleFileName} numberOfLines={1}>
                {files[0].name || "Unknown file"}
              </Text>
              {files[0].size && (
                <Text style={styles.simpleFileSize}>
                  {formatFileSize(files[0].size)}
                </Text>
              )}
            </View>
          ) : files.length > 0 ? (
            // Show file icon when file is uploaded but not an image
            <View style={styles.simpleUploadPreviewContainer}>
              <View style={styles.simpleFileIconContainer}>
                <Ionicons
                  name={getFileIcon(files[0]) as any}
                  size={32}
                  color={Colors.BluePrimary}
                />
              </View>
              <TouchableOpacity
                style={styles.simpleCloseButton}
                onPress={() => removeFile(0)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="close-circle"
                  size={24}
                  color={Colors.OrangePrimary}
                />
              </TouchableOpacity>
              {/* <View style={styles.simpleUploadOverlay}>
                <Text style={styles.simpleUploadOverlayText}>Change</Text>
              </View> */}
              <Text style={styles.simpleFileName} numberOfLines={1}>
                {files[0].name || "Unknown file"}
              </Text>
              {files[0].size && (
                <Text style={styles.simpleFileSize}>
                  {formatFileSize(files[0].size)}
                </Text>
              )}
            </View>
          ) : isUploading || internalUploading ? (
            // Show loading state
            <View style={styles.simpleUploadPreviewContainer}>
              <View style={styles.simpleFileIconContainer}>
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <Ionicons name="sync" size={32} color={Colors.BluePrimary} />
                </Animated.View>
              </View>
              <Text style={styles.simpleFileName}>Uploading...</Text>
            </View>
          ) : (
            // Show upload icon when no file is uploaded
            <>
              <View style={styles.simpleUploadIconContainer}>
                {isUploadSuccess ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={Colors.GreenPrimary || "#28a745"}
                  />
                ) : (
                  <Image
                    source={images.UploadIcon}
                    style={styles.simpleUploadIcon}
                    resizeMode="contain"
                  />
                )}
              </View>
              <Text style={styles.simpleUploadText}>
                {isUploadSuccess ? "Upload Successful!" : uploadText}
              </Text>
            </>
          )}
        </TouchableOpacity>
      ) : (
        // Default Functional Design
        <TouchableOpacity
          style={[
            styles.uploadArea,
            {
              backgroundColor: disabled
                ? backgroundColor + "50"
                : backgroundColor,
              borderColor: error
                ? errorBorderColor
                : files.length > 0
                ? Colors.GreenPrimary || "#28a745"
                : borderColor,
            },
            uploadAreaStyle,
          ]}
          onPress={showFileOptions}
          disabled={disabled || files.length >= maxFiles}
          activeOpacity={0.7}
        >
          <View style={styles.uploadContent}>
            <View style={styles.uploadButtonContainer}>
              {isUploading || internalUploading ? (
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <Ionicons name="sync" size={24} color={Colors.BluePrimary} />
                </Animated.View>
              ) : isUploadSuccess || files.length > 0 ? (
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={Colors.GreenPrimary || "#28a745"}
                />
              ) : (
                uploadIcon || (
                  <Ionicons
                    name="cloud-upload-outline"
                    size={24}
                    color={disabled ? "#ccc" : Colors.BluePrimary}
                  />
                )
              )}
              <Text
                style={[
                  styles.uploadButtonText,
                  {
                    color:
                      isUploading || internalUploading
                        ? Colors.BluePrimary
                        : isUploadSuccess || files.length > 0
                        ? Colors.GreenPrimary || "#28a745"
                        : Colors.BluePrimary,
                  },
                ]}
              >
                {isUploading || internalUploading
                  ? "Uploading..."
                  : isUploadSuccess || files.length > 0
                  ? "Uploaded"
                  : uploadText}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}

      {/* File List - Only show for default design when API upload is successful */}
      {!useSimpleDesign && files.length > 0 && isUploadSuccess && (
        <View style={styles.fileList}>
          {files.map((file, index) => (
            <View key={index} style={[styles.fileItem, fileItemStyle]}>
              {showPreview && file.type?.startsWith("image/") ? (
                <Image source={{ uri: file.uri }} style={styles.filePreview} />
              ) : (
                <View style={styles.fileIconContainer}>
                  <Ionicons
                    name={getFileIcon(file) as any}
                    size={24}
                    color={Colors.BluePrimary}
                  />
                </View>
              )}

              <View style={styles.fileInfo}>
                <Text
                  style={[styles.fileName, { color: textColor }, fileNameStyle]}
                  numberOfLines={1}
                >
                  {file.name || "Unknown file"}
                </Text>
                {file.size && (
                  <Text style={styles.fileSize}>
                    {formatFileSize(file.size)}
                  </Text>
                )}
              </View>

              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removeFile(index)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={Colors.OrangePrimary}
                />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Error Message */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Helper Text */}
      {helperText && !error && (
        <Text style={[styles.helperText, helperTextStyle]}>{helperText}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // marginVertical: 12,
  },
  labelContainer: {
    marginBottom: verticalScale(12),
  },
  label: {
    fontSize: moderateScale(16),
    fontWeight: "500",
    color: "#232323",
    fontFamily: "Poppins-Medium",
  },
  required: {
    color: Colors.OrangePrimary,
  },
  uploadArea: {
    borderWidth: moderateScale(1),
    borderStyle: "solid",
    borderColor: "#E0E0E0",
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    minHeight: verticalScale(56),
  },
  uploadContent: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  uploadButtonContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    width: "100%",
  },
  uploadButtonText: {
    fontSize: moderateScale(16),
    fontWeight: "400",
    marginLeft: horizontalScale(8),
  },
  fileList: {
    marginTop: verticalScale(16),
  },
  fileItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: moderateScale(16),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(8),
    borderWidth: moderateScale(1),
    borderColor: "#E8E8E8",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filePreview: {
    width: horizontalScale(48),
    height: verticalScale(48),
    borderRadius: moderateScale(8),
    marginRight: horizontalScale(12),
  },
  fileIconContainer: {
    width: horizontalScale(48),
    height: verticalScale(48),
    borderRadius: moderateScale(8),
    backgroundColor: "#E8F4FD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: horizontalScale(12),
  },
  fileInfo: {
    flex: 1,
    marginRight: horizontalScale(12),
  },
  fileName: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    marginBottom: verticalScale(4),
  },
  fileSize: {
    fontSize: moderateScale(12),
    color: "#888",
  },
  removeButton: {
    padding: moderateScale(8),
    borderRadius: moderateScale(20),
    backgroundColor: "#FFF5F5",
  },
  fileCount: {
    fontSize: moderateScale(12),
    color: "#888",
    textAlign: "center",
    marginTop: verticalScale(12),
    fontWeight: "500",
  },
  errorText: {
    color: Colors.OrangePrimary,
    fontSize: moderateScale(14),
    marginTop: verticalScale(8),
    fontWeight: "500",
  },
  helperText: {
    color: "#888",
    fontSize: moderateScale(12),
    marginTop: verticalScale(8),
    lineHeight: verticalScale(16),
  },
  // Simple Design Styles
  simpleUploadArea: {
    borderWidth: moderateScale(1),
    borderColor: "#D0D0D0",
    borderRadius: moderateScale(8),
    padding: moderateScale(32),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  simpleUploadIconContainer: {
    marginBottom: verticalScale(0),
  },
  simpleUploadIcon: {
    width: horizontalScale(24),
    height: verticalScale(24),
  },
  simpleUploadText: {
    fontSize: moderateScale(14),
    color: "#274699",
    fontWeight: "400",
  },
  // Simple Design Preview Styles
  simpleUploadPreviewContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  simpleUploadPreview: {
    width: horizontalScale(80),
    height: verticalScale(60),
    borderRadius: 8,
  },
  simpleFileIconContainer: {
    width: horizontalScale(80),
    height: verticalScale(55),
    borderRadius: moderateScale(8),
    backgroundColor: "#E8F4FD",
    alignItems: "center",
    justifyContent: "center",
  },
  simpleUploadOverlay: {
    position: "absolute",
    bottom: verticalScale(-20),
    backgroundColor: Colors.BluePrimary,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(12),
  },
  simpleUploadOverlayText: {
    color: "#FFFFFF",
    fontSize: moderateScale(12),
    fontWeight: "500",
  },
  simpleCloseButton: {
    position: "absolute",
    top: verticalScale(-8),
    right: horizontalScale(-8),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(12),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  simpleFileName: {
    fontSize: moderateScale(12),
    color: "#666",
    textAlign: "center",
    marginTop: verticalScale(8),
    maxWidth: horizontalScale(120),
    fontWeight: "500",
  },
  simpleFileSize: {
    fontSize: moderateScale(10),
    color: "#999",
    textAlign: "center",
    marginTop: verticalScale(2),
    fontWeight: "400",
  },
  successText: {
    fontSize: moderateScale(14),
    color: "#059669",
    fontWeight: "600",
    marginLeft: horizontalScale(8),
  },
});
