import React, { useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Linking,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useThemeColor } from "@/hooks/use-theme-color";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
  Shadows,
} from "@/constants/theme";

const { width, height } = Dimensions.get("window");

interface LocationPermissionModalProps {
  visible: boolean;
  onRequestPermission: () => void;
  onCancel: () => void;
  title?: string;
  message?: string;
  type?: "services" | "permission";
}

export const LocationPermissionModal: React.FC<
  LocationPermissionModalProps
> = ({
  visible,
  onRequestPermission,
  onCancel,
  title,
  message,
  type = "permission",
}) => {
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const surfaceColor = useThemeColor({}, "surface");
  const primaryColor = useThemeColor({}, "primary");
  const borderColor = useThemeColor({}, "border");

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleOpenSettings = () => {
    if (Platform.OS === "ios") {
      Linking.openURL("app-settings:");
    } else {
      Linking.openSettings();
    }
  };

  const getModalContent = () => {
    if (type === "services") {
      return {
        icon: "location-outline" as const,
        title: title || "Location Services Disabled",
        message:
          message ||
          "Please enable location services in your device settings to continue.",
        primaryButtonText: "Open Settings",
        secondaryButtonText: "Cancel",
        onPrimaryPress: handleOpenSettings,
        onSecondaryPress: onCancel,
      };
    }

    return {
      icon: "location-outline" as const,
      title: title || "Location Permission Required",
      message:
        message ||
        "We need location access to provide better services in your area. This helps us find nearby vendors and improve your experience.",
      primaryButtonText: "Allow Location",
      secondaryButtonText: "Not Now",
      onPrimaryPress: onRequestPermission,
      onSecondaryPress: onCancel,
    };
  };

  const content = getModalContent();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      <Animated.View
        style={[
          styles.overlay,
          { backgroundColor: "rgba(0, 0, 0, 0.5)" },
          { opacity: opacityAnim },
        ]}
      >
        <Animated.View
          style={[
            styles.modalContainer,
            {
              backgroundColor: surfaceColor,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={[primaryColor, Colors.light.primaryLight]}
            style={styles.iconContainer}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name={content.icon} size={40} color="white" />
          </LinearGradient>

          <View style={styles.content}>
            <Text style={[styles.title, { color: textColor }]}>
              {content.title}
            </Text>

            <Text style={[styles.message, { color: textColor }]}>
              {content.message}
            </Text>

            <View style={styles.benefitsContainer}>
              <View style={styles.benefitItem}>
                <Ionicons name="search" size={16} color={primaryColor} />
                <Text style={[styles.benefitText, { color: textColor }]}>
                  Find nearby vendors
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <Ionicons name="time" size={16} color={primaryColor} />
                <Text style={[styles.benefitText, { color: textColor }]}>
                  Get accurate delivery times
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <Ionicons
                  name="shield-checkmark"
                  size={16}
                  color={primaryColor}
                />
                <Text style={[styles.benefitText, { color: textColor }]}>
                  Enhanced security
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.secondaryButton, { borderColor }]}
              onPress={content.onSecondaryPress}
              activeOpacity={0.7}
            >
              <Text style={[styles.secondaryButtonText, { color: textColor }]}>
                {content.secondaryButtonText}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={content.onPrimaryPress}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[primaryColor, Colors.light.primaryLight]}
                style={styles.primaryButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.primaryButtonText}>
                  {content.primaryButtonText}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="white" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  modalContainer: {
    width: width * 0.9,
    maxWidth: 400,
    borderRadius: BorderRadius.xl,
    ...Shadows.xl,
    overflow: "hidden",
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    textAlign: "center",
    marginBottom: Spacing.md,
    lineHeight: 28,
  },
  message: {
    fontSize: FontSizes.md,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.lg,
    opacity: 0.8,
  },
  benefitsContainer: {
    marginTop: Spacing.md,
  },
  benefitItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  benefitText: {
    fontSize: FontSizes.sm,
    marginLeft: Spacing.sm,
    opacity: 0.8,
  },
  buttonContainer: {
    flexDirection: "row",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  primaryButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  primaryButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  primaryButtonText: {
    color: "white",
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
  },
  secondaryButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
  },
});
