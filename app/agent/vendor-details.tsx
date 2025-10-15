import { apiUrls } from "@/apis/apis";
import Loader from "@/components/loader";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Shadows,
} from "@/constants/theme";
import useGetQuery from "@/hooks/useGet";
import { useRoleAuth } from "@/hooks/useRoleAuth";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/matrix";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

interface Vendor {
  mobileNumber: string;
  emailId: string;
  _id: string;
  businessName: string;
  userName: string;
  servicesOffered: string;
  priceList: string;
  categoryId: {
    _id: string;
    category_name: string;
    id: string;
  };
  subcategoryId: string;
  aadhaarNumber: string;
  panNumber: string;
  businessImage: string | null;
  aadhaarDoc: string[];
  panDoc: string[];
  photos: string[];
  videos: string[];
  mapLocation: string;
  agentCode: string;
  isActive: boolean;
  isVerified: boolean;
  status: "pending" | "approved" | "rejected";
  lastLogin: string | null;
  loginAttempts: number;
  lockUntil: string | null;
  commissionRate: number;
  totalEarnings: number;
  totalOrders: number;
  rating: number;
  documentVerification: {
    aadharVerified: boolean;
    panVerified: boolean;
    businessImageVerified: boolean;
  };
  createdBy: any;
  assignedAgent: {
    _id: string;
    agentCode: string;
    userName: string;
    mobileNumber: string;
    emailId: string;
    id: string;
  };
  assignedAt: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  joiningDate: string;
  fullAddress: string;
  isFullyVerified: boolean;
  id: string;
}

// Safely resolve an image URI from various possible shapes
const resolveImageUri = (value: any): string | undefined => {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.length > 0) {
    const first = value[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && typeof first.url === "string") {
      return first.url;
    }
  }
  if (typeof value === "object" && typeof value.url === "string") {
    return value.url;
  }
  return undefined;
};

const VendorDetailsScreen = () => {
  const { user } = useRoleAuth();
  const { id } = useLocalSearchParams();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { getQuery } = useGetQuery();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "#10B981";
      case "pending":
        return "#F59E0B";
      case "rejected":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  const getStatusText = (isActive: boolean, status: string) => {
    if (!isActive) return "Inactive";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const loadVendorDetails = async () => {
    if (!id) return;

    setLoading(true);
    getQuery({
      url: `${apiUrls.vendors.getById}/${id}`,
      onSuccess: (response: any) => {
        const vendorData = response.data?.vendor || response.vendor;
        if (vendorData) {
          setVendor(vendorData);
        }
        setLoading(false);
      },
      onFail: (error: any) => {
        console.log("Error fetching vendor details:", error);
        setLoading(false);
        Alert.alert("Error", "Failed to load vendor details");
      },
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadVendorDetails();
    setRefreshing(false);
  };

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleToggleStatus = () => {
    if (!vendor) return;

    Alert.alert(
      "Toggle Status",
      `Are you sure you want to ${
        vendor.isActive ? "deactivate" : "activate"
      } this vendor?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: vendor.isActive ? "Deactivate" : "Activate",
          style: vendor.isActive ? "destructive" : "default",
          onPress: () => {
            // TODO: Implement toggle status API call
            Alert.alert(
              "Success",
              `Vendor ${
                vendor.isActive ? "deactivated" : "activated"
              } successfully`
            );
          },
        },
      ]
    );
  };

  const handleVerifyDocuments = () => {
    if (!vendor) return;

    Alert.alert("Verify Documents", "Select documents to verify:", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Aadhar Card",
        onPress: () => {
          // TODO: Implement document verification
          Alert.alert("Success", "Aadhar card verified successfully");
        },
      },
      {
        text: "PAN Card",
        onPress: () => {
          // TODO: Implement document verification
          Alert.alert("Success", "PAN card verified successfully");
        },
      },
      {
        text: "Business Image",
        onPress: () => {
          // TODO: Implement document verification
          Alert.alert("Success", "Business image verified successfully");
        },
      },
    ]);
  };

  useEffect(() => {
    loadVendorDetails();
  }, [id]);

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <Loader visible={true} />
      </ThemedView>
    );
  }

  if (!vendor) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle"
            size={48}
            color={Colors.light.textSecondary}
          />
          <ThemedText style={styles.errorText}>Vendor not found</ThemedText>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadVendorDetails}
          >
            <ThemedText style={styles.retryButtonText}>Retry</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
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
          <View style={styles.headerText}>
            <ThemedText style={styles.headerSubtitle}>
              {vendor.businessName}
            </ThemedText>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Business Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.profileImageContainer}>
              {(() => {
                const businessImageUri = resolveImageUri(
                  (vendor as any).businessImage
                );
                return businessImageUri ? (
                  <Image
                    source={{ uri: businessImageUri }}
                    style={styles.profileImage}
                  />
                ) : (
                  <View style={styles.profileImagePlaceholder}>
                    <Ionicons
                      name="business"
                      size={32}
                      color={Colors.light.textSecondary}
                    />
                  </View>
                );
              })()}
            </View>
            <View style={styles.profileInfo}>
              <ThemedText style={styles.businessName}>
                {vendor.businessName}
              </ThemedText>
              <ThemedText style={styles.ownerName}>
                Owner: {vendor.userName}
              </ThemedText>
              <View style={styles.statusContainer}>
                <View
                  style={[
                    styles.statusIndicator,
                    {
                      backgroundColor: getStatusColor(
                        vendor.isActive ? "active" : "inactive"
                      ),
                    },
                  ]}
                />
                <ThemedText style={styles.statusText}>
                  {vendor?.mobileNumber || "Not available"}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Quick Actions</ThemedText>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleCall(vendor?.mobileNumber || "")}
            >
              <Ionicons name="call" size={24} color="#2563EB" />
              <ThemedText style={styles.actionText}>Call</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleEmail(vendor?.emailId || "")}
            >
              <Ionicons name="mail" size={24} color="#059669" />
              <ThemedText style={styles.actionText}>Email</ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        {/* Business Information */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>
            Business Information
          </ThemedText>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons
                name="business"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Business Name</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {vendor.businessName}
                </ThemedText>
              </View>
            </View>
            {/* <View style={styles.infoRow}>
              <Ionicons
                name="list"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>
                  Services Offered
                </ThemedText>
                <ThemedText style={styles.infoValue}>
                  {vendor.servicesOffered}
                </ThemedText>
              </View>
            </View> */}
            <View style={styles.infoRow}>
              <Ionicons
                name="folder"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Category</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {vendor.categoryId?.category_name || "Not specified"}
                </ThemedText>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="location"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Address</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {vendor.fullAddress || vendor.mapLocation || "Not specified"}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>
            Contact Information
          </ThemedText>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons
                name="person"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Owner Name</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {vendor.userName}
                </ThemedText>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="call"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Phone Number</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {vendor.assignedAgent?.mobileNumber || "Not available"}
                </ThemedText>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="mail"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Email</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {vendor.assignedAgent?.emailId || "Not available"}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Document Information */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>
            Document Information
          </ThemedText>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons
                name="card"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Aadhar Number</ThemedText>
              </View>
              <View
                style={[
                  styles.verificationBadge,
                  {
                    backgroundColor: vendor.documentVerification.aadharVerified
                      ? "#10B981"
                      : "#F59E0B",
                  },
                ]}
              >
                <ThemedText style={styles.verificationText}>
                  {vendor.documentVerification.aadharVerified
                    ? "Verified"
                    : "Pending"}
                </ThemedText>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="document"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>PAN Number</ThemedText>
              </View>
              <View
                style={[
                  styles.verificationBadge,
                  {
                    backgroundColor: vendor.documentVerification.panVerified
                      ? "#10B981"
                      : "#F59E0B",
                  },
                ]}
              >
                <ThemedText style={styles.verificationText}>
                  {vendor.documentVerification.panVerified
                    ? "Verified"
                    : "Pending"}
                </ThemedText>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="image"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Business Image</ThemedText>
              </View>
              <View
                style={[
                  styles.verificationBadge,
                  {
                    backgroundColor: vendor.documentVerification
                      .businessImageVerified
                      ? "#10B981"
                      : "#F59E0B",
                  },
                ]}
              >
                <ThemedText style={styles.verificationText}>
                  {vendor.documentVerification.businessImageVerified
                    ? "Verified"
                    : "Pending"}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Timeline Information */}
        <View style={styles.sectionTimeline}>
          <ThemedText style={styles.sectionTitle}>Timeline</ThemedText>
          <View style={styles.timelineCard}>
            <View style={styles.timelineItem}>
              <Ionicons
                name="calendar"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.timelineContent}>
                <ThemedText style={styles.timelineLabel}>
                  Joined Date
                </ThemedText>
                <ThemedText style={styles.timelineValue}>
                  {formatDate(vendor.joiningDate)}
                </ThemedText>
              </View>
            </View>
            <View style={styles.timelineItem}>
              <Ionicons
                name="refresh"
                size={20}
                color={Colors.light.textSecondary}
              />
              <View style={styles.timelineContent}>
                <ThemedText style={styles.timelineLabel}>
                  Last Updated
                </ThemedText>
                <ThemedText style={styles.timelineValue}>
                  {formatDate(vendor.updatedAt)}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: verticalScale(50),
    paddingBottom: verticalScale(20),
    paddingHorizontal: horizontalScale(20),
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: horizontalScale(40),
    height: verticalScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerText: {
    flex: 1,
    marginLeft: horizontalScale(16),
  },
  headerSubtitle: {
    fontSize: moderateScale(20),
    color: "#FFFFFF",
    opacity: 0.8,
  },
  moreButton: {
    width: horizontalScale(40),
    height: verticalScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(20),
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: horizontalScale(40),
  },
  errorText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginTop: verticalScale(16),
    textAlign: "center",
  },
  retryButton: {
    marginTop: verticalScale(20),
    paddingHorizontal: horizontalScale(24),
    paddingVertical: verticalScale(12),
    backgroundColor: Colors.light.primary,
    borderRadius: BorderRadius.md,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: FontWeights.semibold,
  },
  profileCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    marginBottom: verticalScale(20),
    ...Shadows.md,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(16),
  },
  profileImageContainer: {
    marginRight: horizontalScale(16),
  },
  profileImage: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
  },
  profileImagePlaceholder: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    backgroundColor: Colors.light.background,
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: {
    flex: 1,
  },
  businessName: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    marginBottom: verticalScale(4),
  },
  ownerName: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginBottom: verticalScale(8),
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusIndicator: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: horizontalScale(8),
  },
  statusText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.light.text,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
  },
  ratingText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.light.text,
    marginLeft: horizontalScale(4),
  },
  section: {
    marginBottom: verticalScale(24),
  },
  sectionTimeline: {
    marginBottom: verticalScale(70),
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: verticalScale(16),
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: moderateScale(12),
  },
  actionButton: {
    flex: 1,
    minWidth: horizontalScale(20) * 2 - moderateScale(12),
    backgroundColor: Colors.light.surface,
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    alignItems: "center",
    ...Shadows.sm,
  },
  actionText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.light.text,
    marginTop: verticalScale(8),
  },
  infoCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    ...Shadows.sm,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.background,
  },
  infoContent: {
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  infoLabel: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginBottom: verticalScale(2),
  },
  infoValue: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.light.text,
  },
  verificationBadge: {
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    borderRadius: BorderRadius.xs,
  },
  verificationText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
    color: "#FFFFFF",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: moderateScale(12),
  },
  metricCard: {
    flex: 1,
    minWidth: horizontalScale(20) * 2 - moderateScale(12),
    backgroundColor: Colors.light.surface,
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    alignItems: "center",
    ...Shadows.sm,
  },
  metricValue: {
    fontSize: moderateScale(18),
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    marginTop: verticalScale(8),
  },
  metricLabel: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginTop: verticalScale(4),
  },
  timelineCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    ...Shadows.sm,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.background,
  },
  timelineContent: {
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  timelineLabel: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginBottom: verticalScale(2),
  },
  timelineValue: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.light.text,
  },
});

export default VendorDetailsScreen;
