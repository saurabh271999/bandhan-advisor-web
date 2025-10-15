import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { AlertModal } from "@/components/dialog/AlertModal";
import Loader from "@/components/loader";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Spacing,
} from "@/constants/theme";
import { useFormValidation } from "@/hooks/useFormValidation";
import { useLocation } from "@/hooks/useLocation";
import { useMobileAuth } from "@/hooks/useMobileAuth";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/matrix";
import { loginSchema } from "@/utils/validationSchemas";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [loginStep, setLoginStep] = useState<string>("");
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState<string>("");
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertType, setAlertType] = useState<"success" | "error" | "info">(
    "info"
  );

  const { login, isLoading, error, clearError, updateProfile } =
    useMobileAuth();
  const { getCurrentLocation, permissionGranted, getAddressFromCoordinates } =
    useLocation();

  const loginForm = useFormValidation({
    schema: loginSchema,
    initialValues: {
      email: "",
      password: "",
      role: "agent",
    },
  });

  const handleLogin = async () => {
    const isValid = await loginForm.validateForm();
    if (!isValid) return;

    try {
      clearError();

      const baseCredentials = {
        email: loginForm.values.email,
        password: loginForm.values.password,
        role: loginForm.values.role,
      };

      // Start login immediately without waiting for location
      console.log("🚀 Starting login process...");
      setLoginStep("Signing in...");

      // First, try to login without location for faster response
      const response = await login(baseCredentials as any);

      if (response && response.status === "success") {
        console.log("✅ Login successful!");

        // Navigate to dashboard immediately
        setLoginStep("Redirecting...");
        router.replace("/agent/(tabs)/dashboard");

        // Update location in background after successful login (non-blocking)
        if (permissionGranted) {
          console.log("📍 Updating location in background...");
          setTimeout(async () => {
            try {
              const current = await getCurrentLocation();
              if (current?.coords) {
                const latitude = current.coords.latitude;
                const longitude = current.coords.longitude;
                const addr = await getAddressFromCoordinates(
                  latitude,
                  longitude
                );

                // Update profile with location (non-blocking)
                updateProfile({
                  latitude,
                  longitude,
                  address: addr?.formattedAddress,
                  location: {
                    type: "Point",
                    coordinates: [Number(longitude), Number(latitude)],
                  },
                }).catch((error) => {
                  console.log("⚠️ Background location update failed:", error);
                  // Don't show error to user as login was successful
                });
              }
            } catch (locationError) {
              console.log(
                "⚠️ Background location update failed:",
                locationError
              );
              // Don't show error to user as login was successful
            }
          }, 1000); // Wait 1 second before updating location
        }
      } else {
        setLoginStep("");
        const errorMessage =
          response?.message || response?.error?.message || "Login failed";
        setAlertTitle("Login Failed");
        setAlertMessage(errorMessage);
        setAlertType("error");
        setAlertVisible(true);
      }
    } catch (error: any) {
      console.error("Login error:", error);
      setLoginStep("");
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error?.message ||
        error?.message ||
        error ||
        "An error occurred during login";
      setAlertTitle("Login Failed");
      setAlertMessage(errorMessage);
      setAlertType("error");
      setAlertVisible(true);
    }
  };

  // Note: Location popup handlers removed as we now handle location in background

  // Show loader overlay when loading
  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <LinearGradient
          colors={["#2563EB", "#3B82F6"]}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.loadingOverlay}>
            <Loader visible={isLoading} />
            {loginStep && (
              <ThemedText style={styles.loadingText}>{loginStep}</ThemedText>
            )}
          </View>
        </LinearGradient>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <LinearGradient
        colors={["#2563EB", "#3B82F6"]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Location is now handled in background after login */}

        {/* Header */}
        <View style={styles.header}>
          <ThemedText style={styles.headerTitle}>Advisor Login</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            Welcome back, advisor
          </ThemedText>
        </View>

        {/* Login Form */}
        <ScrollView
          style={styles.formContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoContainer}>
            <View
              style={[
                styles.logoCircle,
                { backgroundColor: Colors.light.agent + "20" },
              ]}
            >
              <Ionicons name="people" size={40} color={Colors.light.agent} />
            </View>
            <ThemedText style={styles.welcomeText}>
              Sign in to your account
            </ThemedText>
          </View>

          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={Colors.light.agent}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Email Address"
                placeholderTextColor={Colors.light.textTertiary}
                value={loginForm.values.email}
                onChangeText={(value) => loginForm.handleChange("email", value)}
                onBlur={() => loginForm.handleBlur("email")}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isLoading}
              />
            </View>
            {loginForm.getFieldError("email") && (
              <ThemedText style={styles.errorText}>
                {loginForm.getFieldError("email")}
              </ThemedText>
            )}

            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={Colors.light.agent}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={Colors.light.textTertiary}
                value={loginForm.values.password}
                onChangeText={(value) =>
                  loginForm.handleChange("password", value)
                }
                onBlur={() => loginForm.handleBlur("password")}
                secureTextEntry={!showPassword}
                editable={!isLoading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
                disabled={isLoading}
              >
                <Ionicons
                  name={showPassword ? "eye-outline" : "eye-off-outline"}
                  size={20}
                  color={Colors.light.textTertiary}
                />
              </TouchableOpacity>
            </View>
            {loginForm.getFieldError("password") && (
              <ThemedText style={styles.errorText}>
                {loginForm.getFieldError("password")}
              </ThemedText>
            )}
            {Boolean(error) && (
              <ThemedText style={styles.errorText}>
                {typeof error === "string"
                  ? error
                  : (error as any)?.message ?? "An unexpected error occurred"}
              </ThemedText>
            )}
          </View>

          <TouchableOpacity 
            onPress={handleLogin} 
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#2563EB", "#3B82F6"]}
              style={[styles.loginButton, isLoading && styles.disabledButton]}
            >
              <ThemedText style={styles.loginButtonText}>Sign In</ThemedText>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
        <AlertModal
          visible={alertVisible}
          title={alertTitle}
          message={alertMessage}
          type={alertType}
          primaryText="OK"
          onPrimary={() => setAlertVisible(false)}
          onClose={() => setAlertVisible(false)}
        />
      </LinearGradient>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    paddingTop: verticalScale(50),
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(20),
  },
  backButton: {
    position: "absolute",
    left: horizontalScale(10),
    top: verticalScale(50),
    zIndex: 1,
    padding: moderateScale(8),
  },
  headerTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    lineHeight: moderateScale(32),
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: verticalScale(8),
  },
  headerSubtitle: {
    fontSize: FontSizes.md,
    lineHeight: moderateScale(24),
    color: "#FFFFFF",
    textAlign: "center",
    opacity: 0.9,
  },
  formContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: Spacing.xxl,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  welcomeText: {
    fontSize: FontSizes.lg,
    color: Colors.light.text,
    fontWeight: FontWeights.semibold,
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: Spacing.lg,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.backgroundSecondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: verticalScale(4),
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: FontSizes.md,
    color: Colors.light.text,
    padding: 10,
  },
  eyeIcon: {
    padding: 4,
  },
  loginButton: {
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
  },
  disabledButton: {
    opacity: 0.7,
  },
  errorText: {
    color: "#DC2626",
    fontSize: FontSizes.sm,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
    marginTop: -Spacing.sm,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 16,
    fontSize: FontSizes.md,
    color: Colors.light.text,
    fontWeight: FontWeights.medium,
    textAlign: "center",
  },
});
