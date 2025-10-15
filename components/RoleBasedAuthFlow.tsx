import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Spacing,
} from "@/constants/theme";
import { UserRole } from "@/types/auth";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/matrix";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

interface RoleBasedAuthFlowProps {
  role: UserRole;
  onBack: () => void;
}

const RoleBasedAuthFlow = ({ role, onBack }: RoleBasedAuthFlowProps) => {
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Redirect customers directly to dashboard
  useEffect(() => {
    if (role === "customer") {
      setIsRedirecting(true);
      // Small delay to show the selection briefly
      const timer = setTimeout(() => {
        router.replace("/customer/(tabs)/search");
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [role]);

  const getRoleInfo = () => {
    switch (role) {
      case "agent":
        return {
          title: "Agent Access",
          subtitle: "Login to your agent account",
          color: Colors.light.agent,
          gradient: ["#2563EB", "#3B82F6"],
          icon: "people",
          description:
            "Agents are invited by administrators. Please use your provided credentials to login.",
          showSignup: false,
        };
      case "vendor":
        return {
          title: "Vendor Access",
          subtitle: "Join as a vendor or login",
          color: Colors.light.vendor,
          gradient: ["#7C3AED", "#8B5CF6"],
          icon: "storefront",
          description:
            "Create your vendor account to start receiving customer inquiries and grow your business.",
          showSignup: true,
        };
      case "customer":
        return {
          title: "Customer Access",
          subtitle: "Join as a customer or login",
          color: Colors.light.customer,
          gradient: ["#059669", "#10B981"],
          icon: "search",
          description:
            "Create your customer account to find and connect with vendors for your service needs.",
          showSignup: true,
        };
      default:
        return {
          title: "Access",
          subtitle: "Login or signup",
          color: Colors.light.primary,
          gradient: ["#2563EB", "#7C3AED"],
          icon: "person",
          description: "Choose your preferred option to continue.",
          showSignup: true,
        };
    }
  };

  const roleInfo = getRoleInfo();

  // Show loading screen for customers
  if (role === "customer" && isRedirecting) {
    return (
      <ThemedView style={styles.container}>
        <LinearGradient
          colors={roleInfo.gradient as [string, string]}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.loadingContainer}>
            <View style={styles.iconContainer}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: roleInfo.color + "20" },
                ]}
              >
                <Ionicons
                  name={roleInfo.icon as any}
                  size={40}
                  color={roleInfo.color}
                />
              </View>
            </View>
            <ThemedText style={styles.loadingTitle}>
              Welcome Customer!
            </ThemedText>
            <ThemedText style={styles.loadingSubtitle}>
              Taking you to the search page...
            </ThemedText>
            <ActivityIndicator
              size="large"
              color="#FFFFFF"
              style={styles.loader}
            />
          </View>
        </LinearGradient>
      </ThemedView>
    );
  }

  const handleLogin = () => {
    router.push({
      pathname: "/auth/login",
      params: { role },
    });
  };

  const handleSignup = () => {
    // Use vendor-specific signup for vendors, regular signup for customers
    const signupPath =
      role === "vendor" ? "/auth/vendor-signup" : "/auth/signup";
    router.push({
      pathname: signupPath,
      params: { role },
    });
  };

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
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>{roleInfo.title}</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            {roleInfo.subtitle}
          </ThemedText>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: roleInfo.color + "20" },
              ]}
            >
              <Ionicons
                name={roleInfo.icon as any}
                size={40}
                color={roleInfo.color}
              />
            </View>
          </View>

          <ThemedText style={styles.description}>
            {roleInfo.description}
          </ThemedText>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.loginButton]}
              onPress={handleLogin}
            >
              <Ionicons name="log-in-outline" size={20} color="#FFFFFF" />
              <ThemedText style={styles.buttonText}>Login</ThemedText>
            </TouchableOpacity>

            {roleInfo.showSignup && (
              <TouchableOpacity
                style={[styles.button, styles.signupButton]}
                onPress={handleSignup}
              >
                <Ionicons
                  name="person-add-outline"
                  size={20}
                  color={roleInfo.color}
                />
                <ThemedText
                  style={[styles.buttonText, { color: roleInfo.color }]}
                >
                  Sign Up
                </ThemedText>
              </TouchableOpacity>
            )}
          </View>

          {/* Agent-specific message */}
          {role === "agent" && (
            <View style={styles.infoContainer}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color="#FFFFFF"
              />
              <ThemedText style={styles.infoText}>
                Don't have agent credentials? Contact your administrator.
              </ThemedText>
            </View>
          )}
        </View>
      </LinearGradient>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    paddingTop: verticalScale(50),
    paddingHorizontal: horizontalScale(15),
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
    lineHeight: verticalScale(32),
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: verticalScale(8),
    paddingTop: verticalScale(14),
  },
  headerSubtitle: {
    fontSize: FontSizes.md,
    color: "#FFFFFF",
    textAlign: "center",
    opacity: 0.9,
  },
  content: {
    flex: 1,
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    paddingHorizontal: horizontalScale(24),
    paddingTop: verticalScale(40),
    alignItems: "center",
  },
  iconContainer: {
    marginBottom: Spacing.xl,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: moderateScale(50),
    justifyContent: "center",
    alignItems: "center",
  },
  description: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    textAlign: "center",
    lineHeight: verticalScale(24),
    marginBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(16),
  },
  buttonContainer: {
    width: "100%",
    gap: horizontalScale(16),
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(24),
    borderRadius: BorderRadius.md,
    borderWidth: 2,
  },
  loginButton: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  signupButton: {
    backgroundColor: "transparent",
    borderColor: Colors.light.primary,
  },
  buttonText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    marginLeft: horizontalScale(8),
  },
  infoContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: moderateScale(16),
    borderRadius: BorderRadius.md,
    marginTop: verticalScale(32),
  },
  infoText: {
    color: "#FFFFFF",
    fontSize: FontSizes.sm,
    marginLeft: horizontalScale(8),
    flex: 1,
  },
  // Loading screen styles
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: horizontalScale(24),
  },
  loadingTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: verticalScale(24),
    marginBottom: verticalScale(8),
  },
  loadingSubtitle: {
    fontSize: FontSizes.md,
    color: "#FFFFFF",
    textAlign: "center",
    opacity: 0.9,
    marginBottom: verticalScale(32),
  },
  loader: {
    marginTop: verticalScale(16),
  },
});

export default RoleBasedAuthFlow;
