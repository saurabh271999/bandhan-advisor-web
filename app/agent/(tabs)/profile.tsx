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
import { horizontalScale, moderateScale, verticalScale } from "@/utils/matrix";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  Dimensions,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const { user, logout } = useMobileAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isWeb = Platform.OS === "web";
  const { width } = Dimensions.get("window");
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  const handleLogout = () => {
    console.log("Opening logout modal...");
    setShowLogoutModal(true);
  };

  const closeModal = () => {
    if (isLoggingOut) return;
    setShowLogoutModal(false);
  };

  const confirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      console.log("Starting logout process...");
      await logout();
      console.log("Logout successful, navigating to login...");

      setTimeout(() => {
        router.replace("/auth/login");
      }, 500);
    } catch (error) {
      console.error("Logout error:", error);
      setTimeout(() => {
        router.replace("/auth/login");
      }, 500);
    } finally {
      setIsLoggingOut(false);
      setShowLogoutModal(false);
    }
  };

  const getRoleInfo = () => {
    if (!user)
      return {
        title: "Profile",
        color: Colors.light.primary,
        gradient: ["#2563EB", "#3B82F6"],
      };

    const roleMap: Record<string, any> = {
      agent: {
        title: "Agent Profile",
        color: Colors.light.agent,
        gradient: ["#2563EB", "#3B82F6"],
      },
      vendor: {
        title: "Vendor Profile",
        color: Colors.light.vendor,
        gradient: ["#7C3AED", "#8B5CF6"],
      },
      customer: {
        title: "Customer Profile",
        color: Colors.light.customer,
        gradient: ["#059669", "#10B981"],
      },
    };

    return roleMap[user.role] || {
      title: "Profile",
      color: Colors.light.primary,
      gradient: ["#2563EB", "#3B82F6"],
    };
  };

  const roleInfo = getRoleInfo();

  if (isLoggingOut) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingScreenContainer}>
          <Ionicons name="refresh" size={32} color={Colors.light.primary} />
          <ThemedText style={styles.loadingText}>Logging out...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const menuItems = [
    {
      title: "Personal Information",
      icon: "person-outline",
      subtitle: "Manage your profile details",
      onPress: () => router.push("/agent/personal-information"),
    },
    {
      title: "Help & Support",
      icon: "help-circle-outline",
      subtitle: "Get help and contact support",
      onPress: () => router.push("/agent/help-support"),
    },
    {
      title: "About",
      icon: "information-circle-outline",
      subtitle: "Learn more about the app",
      onPress: () => router.push("/agent/about"),
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isWeb && styles.webScrollContent,
        ]}
      >
        <LinearGradient
          colors={roleInfo.gradient as [string, string]}
          style={[styles.header, isWeb && styles.webHeader]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Background Pattern */}
          <View style={styles.headerPattern}>
            <View style={styles.patternCircle1} />
            <View style={styles.patternCircle2} />
            <View style={styles.patternCircle3} />
          </View>

          <View style={[styles.headerContent, isWeb && styles.webHeaderContent]}>
            {/* Profile Avatar */}
            <View style={styles.avatarContainer}>
              <View style={styles.avatarBorder}>
                <Image
                  source={{
                    uri:
                      user?.profileImage ||
                      "https://via.placeholder.com/100x100/2563EB/FFFFFF?text=" +
                        (user?.name?.charAt(0) || "A"),
                  }}
                  style={styles.avatarImage}
                  defaultSource={require("@/assets/images/icon.png")}
                />
              </View>
              <View style={styles.onlineIndicator} />
            </View>

            {/* User Info */}
            <View style={styles.userInfoContainer}>
              <ThemedText style={styles.userName}>
                {user?.name || "Welcome Back"}
              </ThemedText>
              <View style={styles.roleContainer}>
                <View style={styles.roleBadge}>
                  <Ionicons name="shield-checkmark" size={16} color="#FFFFFF" />
                  <ThemedText style={styles.userRole}>Advisor</ThemedText>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        <View style={[styles.content, isWeb && styles.webContent]}>
          <View style={styles.menuContainer}>
            {/* Menu Items */}
            <View style={styles.menuSection}>
              <ThemedText style={styles.menuSectionTitle}>
                Account Settings
              </ThemedText>
              <View style={[styles.menuGrid, isWeb && !isMobile && styles.webMenuGrid]}>
                {menuItems.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.menuItem,
                      isWeb && !isMobile && styles.webMenuItem,
                    ]}
                    onPress={item.onPress}
                    activeOpacity={0.7}
                  >
                    <View style={styles.menuItemLeft}>
                      <View style={styles.menuItemIconContainer}>
                        <Ionicons
                          name={item.icon as any}
                          size={22}
                          color={roleInfo?.color || Colors.light.primary}
                        />
                      </View>
                      <View style={styles.menuItemTextContainer}>
                        <ThemedText style={styles.menuItemText}>
                          {item.title}
                        </ThemedText>
                        <ThemedText style={styles.menuItemSubtext}>
                          {item.subtitle}
                        </ThemedText>
                      </View>
                    </View>
                    <View style={styles.menuItemRight}>
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={Colors.light.textSecondary}
                      />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Logout Button */}
          <View style={styles.logoutSection}>
            <TouchableOpacity 
              style={[
                styles.logoutButton,
                isWeb && !isMobile && styles.webLogoutButton,
              ]} 
              onPress={handleLogout}
            >
              <View style={styles.logoutButtonContent}>
                <View style={styles.logoutIconContainer}>
                  <Ionicons name="log-out-outline" size={22} color="#DC2626" />
                </View>
                <View style={styles.logoutTextContainer}>
                  <ThemedText style={styles.logoutText}>Logout</ThemedText>
                  <ThemedText style={styles.logoutSubtext}>
                    Sign out of your account
                  </ThemedText>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#DC2626" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Logout Modal */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={closeModal}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={closeModal}
          >
            <TouchableOpacity
              style={[
                styles.modalContainer,
                isWeb && styles.webModalContainer,
              ]}
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalContent}>
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <View style={styles.modalIconContainer}>
                    <Ionicons name="log-out" size={32} color="#DC2626" />
                  </View>
                  <ThemedText style={styles.modalTitle}>Logout</ThemedText>
                  <ThemedText style={styles.modalSubtitle}>
                    Are you sure you want to logout from your account?
                  </ThemedText>
                </View>

                {/* Action Buttons */}
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={closeModal}
                    disabled={isLoggingOut}
                  >
                    <ThemedText style={styles.cancelButtonText}>
                      Cancel
                    </ThemedText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.logoutConfirmButton,
                      isLoggingOut && styles.logoutConfirmButtonDisabled,
                    ]}
                    onPress={confirmLogout}
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut ? (
                      <View style={styles.loadingContainer}>
                        <Ionicons name="refresh" size={20} color="#FFFFFF" />
                        <ThemedText style={styles.logoutConfirmButtonText}>
                          Logging out...
                        </ThemedText>
                      </View>
                    ) : (
                      <View style={styles.logoutButtonContent}>
                        <Ionicons name="log-out" size={20} color="#FFFFFF" />
                        <ThemedText style={styles.logoutConfirmButtonText}>
                          Logout
                        </ThemedText>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  webScrollContent: {
    alignItems: "center",
  },
  header: {
    paddingTop: verticalScale(60),
    paddingBottom: verticalScale(10),
    paddingHorizontal: horizontalScale(20),
    position: "relative",
    overflow: "hidden",
  },
  webHeader: {
    paddingTop: verticalScale(40),
    width: "100%",
  },
  headerPattern: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  patternCircle1: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#FFFFFF",
    top: -30,
    right: -30,
  },
  patternCircle2: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFFFFF",
    bottom: -20,
    left: -20,
  },
  patternCircle3: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFFFFF",
    top: "50%",
    right: 20,
  },
  headerContent: {
    alignItems: "center",
    zIndex: 1,
  },
  webHeaderContent: {
    maxWidth: 1200,
    width: "100%",
    alignSelf: "center",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: verticalScale(20),
  },
  avatarBorder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.3)",
    ...Shadows.lg,
  },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#10B981",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  userInfoContainer: {
    alignItems: "center",
    width: "100%",
  },
  userName: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: "#FFFFFF",
    marginBottom: 8,
    textAlign: "center",
  },
  roleContainer: {
    marginVertical: verticalScale(10),
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(8),
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  userRole: {
    fontSize: FontSizes.sm,
    color: "#FFFFFF",
    marginLeft: 6,
    fontWeight: FontWeights.semibold,
  },
  content: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  webContent: {
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
  },
  menuContainer: {
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: verticalScale(24),
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(20),
  },
  menuSection: {
    marginBottom: verticalScale(24),
  },
  menuSectionTitle: {
    fontSize: moderateScale(20),
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: verticalScale(16),
  },
  menuGrid: {
    gap: verticalScale(8),
  },
  webMenuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    backgroundColor: Colors.light.surface,
    borderRadius: moderateScale(12),
    ...Shadows.sm,
  },
  webMenuItem: {
    flex: 1,
    minWidth: 280,
    maxWidth: "48%",
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuItemIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0F9FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: horizontalScale(12),
  },
  menuItemTextContainer: {
    flex: 1,
  },
  menuItemText: {
    fontSize: FontSizes.md,
    color: Colors.light.text,
    fontWeight: FontWeights.semibold,
    marginBottom: verticalScale(2),
  },
  menuItemSubtext: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
  },
  menuItemRight: {
    marginLeft: horizontalScale(8),
  },
  logoutSection: {
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(20),
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    backgroundColor: "#FEF2F2",
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: "#FECACA",
    ...Shadows.sm,
  },
  webLogoutButton: {
    maxWidth: 600,
    alignSelf: "center",
    width: "100%",
  },
  logoutButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  logoutIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: horizontalScale(12),
  },
  logoutTextContainer: {
    flex: 1,
  },
  logoutText: {
    fontSize: FontSizes.md,
    color: "#DC2626",
    fontWeight: FontWeights.semibold,
    marginBottom: verticalScale(2),
  },
  logoutSubtext: {
    fontSize: FontSizes.sm,
    color: "#DC2626",
    opacity: 0.7,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBackdrop: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    maxWidth: 400,
    marginHorizontal: horizontalScale(20),
  },
  webModalContainer: {
    maxWidth: 450,
  },
  modalContent: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.xl,
    padding: moderateScale(24),
    ...Shadows.lg,
  },
  modalHeader: {
    alignItems: "center",
    marginBottom: verticalScale(24),
  },
  modalIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FEF2F2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(16),
  },
  modalTitle: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    marginBottom: verticalScale(8),
  },
  modalSubtitle: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: "row",
    gap: horizontalScale(12),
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
  logoutConfirmButton: {
    flex: 1,
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(20),
    borderRadius: BorderRadius.md,
    backgroundColor: "#DC2626",
    alignItems: "center",
    ...Shadows.sm,
  },
  logoutConfirmButtonDisabled: {
    opacity: 0.7,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(8),
  },
  logoutConfirmButtonText: {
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
});