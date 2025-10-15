import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Shadows,
} from "@/constants/theme";
import { useFormValidation } from "@/hooks/useFormValidation";
import { useMobileAuth } from "@/hooks/useMobileAuth";
import { UserRole } from "@/types/auth";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/matrix";
import { signupSchema } from "@/utils/validationSchemas";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

export default function SignupScreen() {
  const { role } = useLocalSearchParams<{ role: UserRole }>();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    signup,
    signupLoading,
    error: signupError,
    clearError,
  } = useMobileAuth();

  // Signup form validation
  const signupForm = useFormValidation({
    schema: signupSchema,
    initialValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      password_confirmation: "",
      role: role || "customer",
    },
  });

  const handleSignup = async () => {
    const isValid = await signupForm.validateForm();
    if (!isValid) return;

    try {
      clearError();
      await signup(signupForm.values as any);
      Alert.alert("Success", "Account created successfully!", [
        {
          text: "OK",
          onPress: () => {},
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Registration Failed",
        signupError || "An error occurred during registration"
      );
    }
  };

  const getRoleInfo = () => {
    switch (role) {
      case "agent":
        return {
          title: "Agent Signup",
          color: Colors.light.agent,
          gradient: ["#2563EB", "#3B82F6"],
        };
      case "vendor":
        return {
          title: "Vendor Signup",
          color: Colors.light.vendor,
          gradient: ["#7C3AED", "#8B5CF6"],
        };
      case "customer":
        return {
          title: "Customer Signup",
          color: Colors.light.customer,
          gradient: ["#059669", "#10B981"],
        };
      default:
        return {
          title: "Create Account",
          color: Colors.light.primary,
          gradient: ["#2563EB", "#7C3AED"],
        };
    }
  };

  const roleInfo = getRoleInfo();

  return (
    <ThemedView style={styles.container}>
      <LinearGradient
        colors={roleInfo.gradient as [string, string]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>{roleInfo.title}</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            {role ? `Join as ${role}` : "Join our community"}
          </ThemedText>
        </View>

        {/* Form Container */}
        <KeyboardAvoidingView
          style={styles.formContainer}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
              <View style={styles.formContent}>
                {/* Logo Section */}
                <View style={styles.logoContainer}>
                  <View
                    style={[
                      styles.logoCircle,
                      { backgroundColor: roleInfo.color + "20" },
                    ]}
                  >
                    <Ionicons
                      name={
                        role === "agent"
                          ? "people"
                          : role === "vendor"
                          ? "storefront"
                          : "person-add"
                      }
                      size={40}
                      color={roleInfo.color}
                    />
                  </View>
                  <ThemedText style={styles.welcomeText}>
                    Join Bandhan Guru
                  </ThemedText>
                  <ThemedText style={styles.welcomeSubtext}>
                    Create your account to get started
                  </ThemedText>
                </View>

                {/* Form Fields */}
                <View style={styles.inputContainer}>
                  {/* Name Input */}
                  <View style={styles.inputGroup}>
                    <ThemedText style={styles.inputLabel}>Full Name</ThemedText>
                    <View style={styles.inputWrapper}>
                      <Ionicons
                        name="person-outline"
                        size={20}
                        color={roleInfo.color}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Enter your full name"
                        placeholderTextColor={Colors.light.textTertiary}
                        value={signupForm.values.name}
                        onChangeText={(value) =>
                          signupForm.handleChange("name", value)
                        }
                        onBlur={() => signupForm.handleBlur("name")}
                        autoCapitalize="words"
                      />
                    </View>
                    {signupForm.getFieldError("name") && (
                      <ThemedText style={styles.errorText}>
                        {signupForm.getFieldError("name")}
                      </ThemedText>
                    )}
                  </View>

                  {/* Email Input */}
                  <View style={styles.inputGroup}>
                    <ThemedText style={styles.inputLabel}>
                      Email Address
                    </ThemedText>
                    <View style={styles.inputWrapper}>
                      <Ionicons
                        name="mail-outline"
                        size={20}
                        color={roleInfo.color}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Enter your email"
                        placeholderTextColor={Colors.light.textTertiary}
                        value={signupForm.values.email}
                        onChangeText={(value) =>
                          signupForm.handleChange("email", value)
                        }
                        onBlur={() => signupForm.handleBlur("email")}
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />
                    </View>
                    {signupForm.getFieldError("email") && (
                      <ThemedText style={styles.errorText}>
                        {signupForm.getFieldError("email")}
                      </ThemedText>
                    )}
                  </View>

                  {/* Phone Input */}
                  <View style={styles.inputGroup}>
                    <ThemedText style={styles.inputLabel}>
                      Phone Number
                    </ThemedText>
                    <View style={styles.inputWrapper}>
                      <Ionicons
                        name="call-outline"
                        size={20}
                        color={roleInfo.color}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Enter your phone number"
                        placeholderTextColor={Colors.light.textTertiary}
                        value={signupForm.values.phone}
                        onChangeText={(value) =>
                          signupForm.handleChange("phone", value)
                        }
                        onBlur={() => signupForm.handleBlur("phone")}
                        keyboardType="phone-pad"
                      />
                    </View>
                    {signupForm.getFieldError("phone") && (
                      <ThemedText style={styles.errorText}>
                        {signupForm.getFieldError("phone")}
                      </ThemedText>
                    )}
                  </View>

                  {/* Password Input */}
                  <View style={styles.inputGroup}>
                    <ThemedText style={styles.inputLabel}>Password</ThemedText>
                    <View style={styles.inputWrapper}>
                      <Ionicons
                        name="lock-closed-outline"
                        size={20}
                        color={roleInfo.color}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Enter your password"
                        placeholderTextColor={Colors.light.textTertiary}
                        value={signupForm.values.password}
                        onChangeText={(value) =>
                          signupForm.handleChange("password", value)
                        }
                        onBlur={() => signupForm.handleBlur("password")}
                        secureTextEntry={!showPassword}
                      />
                      <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        style={styles.eyeIcon}
                      >
                        <Ionicons
                          name={
                            showPassword ? "eye-outline" : "eye-off-outline"
                          }
                          size={20}
                          color={Colors.light.textTertiary}
                        />
                      </TouchableOpacity>
                    </View>
                    {signupForm.getFieldError("password") && (
                      <ThemedText style={styles.errorText}>
                        {signupForm.getFieldError("password")}
                      </ThemedText>
                    )}
                  </View>

                  {/* Confirm Password Input */}
                  <View style={styles.inputGroup}>
                    <ThemedText style={styles.inputLabel}>
                      Confirm Password
                    </ThemedText>
                    <View style={styles.inputWrapper}>
                      <Ionicons
                        name="lock-closed-outline"
                        size={20}
                        color={roleInfo.color}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Confirm your password"
                        placeholderTextColor={Colors.light.textTertiary}
                        value={signupForm.values.password_confirmation}
                        onChangeText={(value) =>
                          signupForm.handleChange(
                            "password_confirmation",
                            value
                          )
                        }
                        onBlur={() =>
                          signupForm.handleBlur("password_confirmation")
                        }
                        secureTextEntry={!showConfirmPassword}
                      />
                      <TouchableOpacity
                        onPress={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        style={styles.eyeIcon}
                      >
                        <Ionicons
                          name={
                            showConfirmPassword
                              ? "eye-outline"
                              : "eye-off-outline"
                          }
                          size={20}
                          color={Colors.light.textTertiary}
                        />
                      </TouchableOpacity>
                    </View>
                    {signupForm.getFieldError("password_confirmation") && (
                      <ThemedText style={styles.errorText}>
                        {signupForm.getFieldError("password_confirmation")}
                      </ThemedText>
                    )}
                  </View>
                </View>

                {/* Error Display */}
                {signupError && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={20} color="#DC2626" />
                    <ThemedText style={styles.errorText}>
                      {signupError}
                    </ThemedText>
                  </View>
                )}

                {/* Submit Button */}
                <View style={styles.submitContainer}>
                  <TouchableOpacity
                    onPress={handleSignup}
                    disabled={signupLoading}
                    style={[
                      styles.submitButton,
                      signupLoading && styles.submitButtonDisabled,
                    ]}
                  >
                    <LinearGradient
                      colors={
                        signupLoading
                          ? ["#9CA3AF", "#6B7280"]
                          : (roleInfo.gradient as [string, string])
                      }
                      style={styles.submitGradient}
                    >
                      {signupLoading ? (
                        <View style={styles.loadingContainer}>
                          <ActivityIndicator size="small" color="#FFFFFF" />
                          <ThemedText style={styles.submitText}>
                            Creating Account...
                          </ThemedText>
                        </View>
                      ) : (
                        <View style={styles.submitContent}>
                          <Ionicons
                            name="person-add"
                            size={20}
                            color="#FFFFFF"
                          />
                          <ThemedText style={styles.submitText}>
                            Create Account
                          </ThemedText>
                        </View>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                {/* Login Link */}
                <View style={styles.loginContainer}>
                  <ThemedText style={styles.loginText}>
                    Already have an account?{" "}
                  </ThemedText>
                  <TouchableOpacity
                    onPress={() =>
                      router.push({
                        pathname: "/auth/login",
                        params: { role },
                      })
                    }
                  >
                    <ThemedText
                      style={[styles.loginLink, { color: roleInfo.color }]}
                    >
                      Sign In
                    </ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </ScrollView>
        </KeyboardAvoidingView>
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
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(50),
  },
  formContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(30),
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: verticalScale(40),
  },
  logoCircle: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(16),
    ...Shadows.sm,
  },
  welcomeText: {
    fontSize: FontSizes.xl,
    color: Colors.light.text,
    fontWeight: FontWeights.bold,
    textAlign: "center",
    marginBottom: verticalScale(8),
  },
  welcomeSubtext: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: verticalScale(30),
  },
  inputGroup: {
    marginBottom: verticalScale(20),
  },
  inputLabel: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: verticalScale(8),
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.backgroundSecondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(4),
    borderWidth: 1,
    borderColor: Colors.light.border,
    ...Shadows.sm,
  },
  inputIcon: {
    marginRight: horizontalScale(12),
  },
  input: {
    flex: 1,
    fontSize: FontSizes.md,
    color: Colors.light.text,
  },
  eyeIcon: {
    padding: moderateScale(4),
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: BorderRadius.sm,
    padding: horizontalScale(12),
    marginBottom: verticalScale(16),
    borderLeftWidth: 4,
    borderLeftColor: "#DC2626",
  },
  errorText: {
    color: "#DC2626",
    fontSize: FontSizes.sm,
    marginLeft: horizontalScale(8),
    flex: 1,
  },
  submitContainer: {
    marginBottom: verticalScale(30),
  },
  submitButton: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    ...Shadows.md,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitGradient: {
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(24),
    alignItems: "center",
    justifyContent: "center",
  },
  submitContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    marginLeft: horizontalScale(8),
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(20),
  },
  loginText: {
    color: Colors.light.textSecondary,
    fontSize: FontSizes.md,
  },
  loginLink: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
  },
});
