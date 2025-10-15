import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// --- Mocked Theme Constants to resolve import errors ---
const Colors = {
  light: {
    text: "#1F2937",
    surface: "#FFFFFF",
    border: "#E5E7EB",
    primary: "#3B82F6",
    primaryLight: "#60A5FA",
    success: "#10B981",
    accent: "#10B981", // Using success color as accent
    error: "#EF4444",
    warning: "#F59E0B",
  },
};

const Spacing = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

const FontSizes = {
  md: 16,
  xl: 24,
};

const FontWeights = {
  medium: "500" as "500",
  semibold: "600" as "600",
  bold: "700" as "700",
};

const BorderRadius = {
  lg: 12,
  xl: 16,
};

const Shadows = {
  xl: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
};
// --- End of Mocked Theme Constants ---

const { width } = Dimensions.get("window");

type AlertType = "success" | "error" | "info";

interface AlertModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  type?: AlertType;
  primaryText?: string;
  secondaryText?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
  onClose?: () => void;
}

// Simplified config to remove dependency on Ionicons and LinearGradient
const typeConfig: Record<AlertType, { iconChar: string; color: string }> = {
  success: {
    iconChar: "✓",
    color: Colors.light.success,
  },
  error: {
    iconChar: "!",
    color: Colors.light.error,
  },
  info: {
    iconChar: "i",
    color: Colors.light.primary,
  },
};

export const AlertModal: React.FC<AlertModalProps> = ({
  visible,
  title = "",
  message = "",
  type = "info",
  primaryText = "OK",
  secondaryText,
  onPrimary,
  onSecondary,
  onClose,
}) => {
  const surfaceColor = Colors.light.surface;
  const textColor = Colors.light.text;

  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.9,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handlePrimary = () => {
    onPrimary?.();
    onClose?.();
  };

  const handleSecondary = () => {
    onSecondary?.();
    onClose?.();
  };

  const cfg = typeConfig[type];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: surfaceColor,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Replaced LinearGradient and Ionicons with a standard View and Text */}
          <View style={[styles.iconWrap, { backgroundColor: cfg.color }]}>
            <Text style={styles.iconText}>{cfg.iconChar}</Text>
          </View>

          {!!title && (
            <Text style={[styles.title, { color: textColor }]}>{title}</Text>
          )}
          {!!message && (
            <Text style={[styles.message, { color: textColor }]}>
              {message}
            </Text>
          )}

          <View style={styles.actions}>
            {secondaryText ? (
              <TouchableOpacity
                onPress={handleSecondary}
                style={[styles.secondaryButton]}
              >
                <Text style={[styles.secondaryText, { color: textColor }]}>
                  {secondaryText}
                </Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              onPress={handlePrimary}
              style={styles.primaryButton}
              activeOpacity={0.9}
            >
              <View
                style={[styles.primaryGradient, { backgroundColor: cfg.color }]}
              >
                <Text style={styles.primaryText}>{primaryText}</Text>
              </View>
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
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  card: {
    width: width * 0.9,
    maxWidth: 420,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    ...Shadows.xl,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  iconText: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "bold",
  },
  title: {
    textAlign: "center",
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    marginBottom: Spacing.sm,
  },
  message: {
    textAlign: "center",
    fontSize: FontSizes.md,
    opacity: 0.85,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  secondaryButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
  },
  secondaryText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
  },
  primaryButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  primaryGradient: {
    paddingVertical: Spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    color: "#fff",
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
  },
});

export default AlertModal;
