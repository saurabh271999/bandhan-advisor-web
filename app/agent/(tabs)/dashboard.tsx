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
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

interface Vendor {
  mobileNumber: string;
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

interface AgentStats {
  vendorCounts: {
    totalVendors: number;
    activeVendors: number;
    verifiedVendors: number;
    inactiveVendors: number;
    unverifiedVendors: number;
  };
  paymentStats: {
    totalPayments: number;
    totalSubscriptions: number;
    monthlyPayments: number;
    monthlySubscriptions: number;
    activeSubscriptions: number;
    expiredSubscriptions: number;
    pendingPayments: number;
  };
  lastUpdated: string;
}

const isWeb = Platform.OS === "web";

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

const AgentDashboard = () => {
  const { user, logout } = useRoleAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<AgentStats>({
    vendorCounts: {
      totalVendors: 0,
      activeVendors: 0,
      verifiedVendors: 0,
      inactiveVendors: 0,
      unverifiedVendors: 0,
    },
    paymentStats: {
      totalPayments: 0,
      totalSubscriptions: 0,
      monthlyPayments: 0,
      monthlySubscriptions: 0,
      activeSubscriptions: 0,
      expiredSubscriptions: 0,
      pendingPayments: 0,
    },
    lastUpdated: new Date().toISOString(),
  });
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);
  const { getQuery, loading } = useGetQuery();

  const loadDashboardData = async () => {
    if (!user?.id) {
      console.log("No user ID available for loading dashboard data");
      return;
    }

    setStatsLoading(true);

    getQuery({
      url: apiUrls.vendors.dashboardStats,
      onSuccess: (response: any) => {
        const statsData = response.data?.stats || response.stats;
        if (statsData) {
          setStats(statsData);
        } else {
          console.log("No stats data found in response");
        }
        setStatsLoading(false);
      },
      onFail: (error: any) => {
        setStats({
          vendorCounts: {
            totalVendors: 0,
            activeVendors: 0,
            verifiedVendors: 0,
            inactiveVendors: 0,
            unverifiedVendors: 0,
          },
          paymentStats: {
            totalPayments: 0,
            totalSubscriptions: 0,
            monthlyPayments: 0,
            monthlySubscriptions: 0,
            activeSubscriptions: 0,
            expiredSubscriptions: 0,
            pendingPayments: 0,
          },
          lastUpdated: new Date().toISOString(),
        });
        setStatsLoading(false);
      },
    });
  };

  const getVendors = () => {
    if (!user?.id) return;

    getQuery({
      url: apiUrls.vendors.getByAgent,
      onSuccess: (response: any) => {
        let vendorsData = [];
        if (response.data && response.data.vendors) {
          vendorsData = response.data.vendors;
        } else if (response.vendors) {
          vendorsData = response.vendors;
        }
        setVendors(vendorsData);

        const statsData = response.data?.stats || response.stats;
        if (statsData) {
          console.log("Found stats in vendors response:", statsData);
          setStats(statsData);
        }
      },
      onFail: (error: any) => {
        console.log("Error fetching vendors:", error);
      },
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadDashboardData(), getVendors()]);
    setRefreshing(false);
  };

  const handleAddVendor = () => {
    router.push("/agent/add-vendores");
  };

  const handleVendorDetails = (vendor: Vendor) => {
    router.push(`/agent/vendor-details?id=${vendor._id}` as any);
  };

  const handleSyncOfflineData = () => {
    Alert.alert("Sync", "Syncing offline data...", [
      { text: "OK", onPress: () => setIsOnline(true) },
    ]);
  };

  useEffect(() => {
    if (user?.id) {
      loadDashboardData();
      getVendors();
    }
  }, [user?.id]);

  useEffect(() => {
    console.log("Vendors state updated:", vendors);
  }, [vendors]);

  const renderProfileImage = () => {
    const uri = resolveImageUri((user as any)?.profileImage);
    if (uri) {
      return <Image source={{ uri }} style={styles.headerButtonImage} />;
    }
    return (
      <View style={styles.headerButton}>
        <Ionicons name="person" size={20} color="#FFFFFF" />
      </View>
    );
  };

  const renderStatCards = () => (
    <View style={styles.statsContainer}>
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: "#F0F9FF" }]}>
          <Ionicons name="people" size={24} color="#2563EB" />
          <ThemedText style={styles.statNumber}>
            {stats.vendorCounts.totalVendors}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Total Vendors</ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#F0FDF4" }]}>
          <Ionicons name="checkmark-circle" size={24} color="#059669" />
          <ThemedText style={styles.statNumber}>
            {stats.vendorCounts.activeVendors}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Active Vendors</ThemedText>
        </View>
      </View>
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.section}>
      <ThemedText style={styles.sectionTitle}>Quick Actions</ThemedText>
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={handleAddVendor}
        >
          <LinearGradient
            colors={["#2563EB", "#3B82F6"]}
            style={styles.quickActionGradient}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
            <ThemedText style={styles.quickActionText}>Add Vendor</ThemedText>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => router.push("/agent/analytics")}
        >
          <LinearGradient
            colors={["#059669", "#10B981"]}
            style={styles.quickActionGradient}
          >
            <Ionicons name="analytics" size={24} color="#FFFFFF" />
            <ThemedText style={styles.quickActionText}>Analytics</ThemedText>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderVendorCard = (vendor: Vendor) => (
    <TouchableOpacity
      key={vendor._id}
      style={styles.vendorCard}
      onPress={() => handleVendorDetails(vendor)}
    >
      <View style={styles.vendorInfo}>
        <View style={styles.vendorHeader}>
          <ThemedText style={styles.vendorName}>
            {vendor.businessName}
          </ThemedText>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: vendor.isActive ? "#10B981" : "#EF4444",
              },
            ]}
          >
            <ThemedText style={styles.statusBadgeText}>
              {vendor.isActive ? "Active" : "Inactive"}
            </ThemedText>
          </View>
        </View>
        <ThemedText style={styles.vendorType}>
          Owner: {vendor.userName}
        </ThemedText>
        <ThemedText style={styles.vendorLocation}>
          {vendor.categoryId?.category_name || vendor.servicesOffered}
        </ThemedText>
        <View style={styles.vendorStats}>
          <View style={styles.vendorStat}>
            <Ionicons
              name="call"
              size={12}
              color={Colors.light.textSecondary}
            />
            <ThemedText style={styles.vendorStatText}>
              {vendor?.mobileNumber || "N/A"}
            </ThemedText>
          </View>
          <View style={styles.vendorStat}>
            <Ionicons
              name="time"
              size={12}
              color={Colors.light.textSecondary}
            />
            <ThemedText style={styles.vendorStatText}>
              Joined {new Date(vendor.joiningDate).toLocaleDateString()}
            </ThemedText>
          </View>
        </View>
      </View>
      <Ionicons
        name="chevron-forward"
        size={20}
        color={Colors.light.textSecondary}
      />
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons
        name="people-outline"
        size={48}
        color={Colors.light.textSecondary}
      />
      <ThemedText style={styles.emptyStateText}>No vendors found</ThemedText>
      <ThemedText style={styles.emptyStateSubtext}>
        Start by adding your first vendor
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <Loader visible={loading || statsLoading} />

      {/* Header */}
      <LinearGradient
        colors={["#2563EB", "#3B82F6"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <View>
              <ThemedText style={styles.welcomeText}>Welcome back,</ThemedText>
              <ThemedText style={styles.userName}>{user?.name}</ThemedText>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => router.push("/agent/profile")}
              >
                {renderProfileImage()}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusIndicator,
                { backgroundColor: isOnline ? "#10B981" : "#F59E0B" },
              ]}
            />
            <ThemedText style={styles.statusText}>
              {isOnline ? "Online" : "Offline"}
            </ThemedText>
            {!isOnline && (
              <TouchableOpacity onPress={handleSyncOfflineData}>
                <ThemedText style={styles.syncText}>Sync Now</ThemedText>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={isWeb && styles.webContentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={isWeb && styles.webMaxWidth}>
          {/* Stats Cards */}
          {renderStatCards()}

          {/* Quick Actions */}
          {renderQuickActions()}

          {/* Recent Vendors */}
          <View style={styles.sectionVendors}>
            <View style={styles.sectionHeader}>
              <ThemedText style={styles.sectionTitle}>
                Recent Vendors
              </ThemedText>
              <TouchableOpacity
                onPress={() => router.push("/agent/(tabs)/vendors")}
              >
                <ThemedText style={styles.seeAllText}>See All</ThemedText>
              </TouchableOpacity>
            </View>

            {vendors.length > 0
              ? vendors.map(renderVendorCard)
              : renderEmptyState()}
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
    paddingTop: isWeb ? 30 : 50,
    paddingBottom: 20,
    paddingHorizontal: isWeb ? 24 : 20,
  },
  headerContent: {
    gap: 16,
    ...(isWeb && {
      maxWidth: 1200,
      width: "100%",
      alignSelf: "center",
    }),
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  welcomeText: {
    fontSize: isWeb ? 16 : FontSizes.md,
    color: "#FFFFFF",
    opacity: 0.9,
  },
  userName: {
    fontSize: isWeb ? 24 : moderateScale(20),
    fontWeight: FontWeights.bold,
    color: "#FFFFFF",
  },
  headerActions: {
    flexDirection: "row",
    gap: moderateScale(12),
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerButtonImage: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: isWeb ? 14 : FontSizes.sm,
    color: "#FFFFFF",
    fontWeight: FontWeights.medium,
  },
  syncText: {
    fontSize: isWeb ? 14 : FontSizes.sm,
    color: "#FFFFFF",
    fontWeight: FontWeights.semibold,
    textDecorationLine: "underline",
  },
  content: {
    flex: 1,
  },
  webContentContainer: {
    alignItems: "center",
  },
  webMaxWidth: {
    maxWidth: 1200,
    width: "100%",
    paddingHorizontal: 24,
  },
  statsContainer: {
    marginTop: isWeb ? 20 : Platform.OS === "android" ? verticalScale(20) : -verticalScale(20),
    gap: 12,
    ...(isWeb && {
      paddingHorizontal: 0,
    }),
    ...(!isWeb && {
      paddingHorizontal: horizontalScale(20),
    }),
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    ...(isWeb && {
      flexWrap: "wrap",
    }),
  },
  statCard: {
    flex: 1,
    padding: isWeb ? 20 : moderateScale(16),
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    ...(isWeb && {
      minWidth: 200,
    }),
  },
  statNumber: {
    fontSize: isWeb ? 24 : moderateScale(18),
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: isWeb ? 14 : FontSizes.sm,
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },
  section: {
    marginTop: isWeb ? 32 : verticalScale(24),
    ...(isWeb && {
      paddingHorizontal: 0,
    }),
    ...(!isWeb && {
      paddingHorizontal: horizontalScale(20),
    }),
  },
  sectionVendors: {
    marginTop: isWeb ? 32 : verticalScale(20),
    marginBottom: isWeb ? 60 : verticalScale(50),
    ...(isWeb && {
      paddingHorizontal: 0,
    }),
    ...(!isWeb && {
      paddingHorizontal: horizontalScale(20),
    }),
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: isWeb ? 20 : verticalScale(16),
  },
  sectionTitle: {
    fontSize: isWeb ? 20 : FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: isWeb ? 20 : verticalScale(16),
  },
  seeAllText: {
    fontSize: isWeb ? 14 : FontSizes.sm,
    color: Colors.light.primary,
    fontWeight: FontWeights.medium,
  },
  quickActions: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    alignItems: "center",
    ...(isWeb && {
      flexWrap: "wrap",
    }),
  },
  quickActionButton: {
    flex: 1,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    ...(isWeb && {
      minWidth: 200,
      flex: 0,
    }),
  },
  quickActionGradient: {
    padding: isWeb ? 20 : moderateScale(16),
    alignItems: "center",
    gap: 8,
  },
  quickActionText: {
    fontSize: isWeb ? 14 : FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
  },
  vendorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    padding: isWeb ? 20 : moderateScale(16),
    borderRadius: 12,
    marginBottom: isWeb ? 16 : verticalScale(12),
    ...Shadows.sm,
    ...(isWeb && {
      cursor: "pointer",
      transition: "transform 0.2s",
    }),
  },
  vendorInfo: {
    flex: 1,
  },
  vendorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  vendorName: {
    fontSize: isWeb ? 16 : FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  statusBadgeText: {
    fontSize: isWeb ? 12 : FontSizes.xs,
    fontWeight: FontWeights.medium,
    color: "#FFFFFF",
  },
  vendorType: {
    fontSize: isWeb ? 14 : FontSizes.sm,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  vendorLocation: {
    fontSize: isWeb ? 14 : FontSizes.sm,
    color: Colors.light.textTertiary,
    marginBottom: 4,
  },
  vendorStats: {
    flexDirection: "row",
    gap: 16,
    marginTop: 4,
    flexWrap: "wrap",
  },
  vendorStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  vendorStatText: {
    fontSize: isWeb ? 12 : FontSizes.xs,
    color: Colors.light.textSecondary,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: isWeb ? 60 : verticalScale(40),
    paddingHorizontal: isWeb ? 24 : horizontalScale(20),
  },
  emptyStateText: {
    fontSize: isWeb ? 18 : FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginTop: isWeb ? 20 : verticalScale(16),
    textAlign: "center",
  },
  emptyStateSubtext: {
    fontSize: isWeb ? 14 : FontSizes.sm,
    color: Colors.light.textSecondary,
    marginTop: isWeb ? 12 : verticalScale(8),
    textAlign: "center",
  },
});

export default AgentDashboard;