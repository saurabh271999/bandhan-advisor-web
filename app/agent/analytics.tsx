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
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  Dimensions,
} from "react-native";

interface Vendor {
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

const { width: screenWidth } = Dimensions.get("window");

const AnalyticsScreen = () => {
  const { user } = useRoleAuth();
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
  const [statsLoading, setStatsLoading] = useState(false);
  const { getQuery, loading } = useGetQuery();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const loadAnalyticsData = async () => {
    if (user?.id) {
      setStatsLoading(true);

      // Load stats
      getQuery({
        url: apiUrls.vendors.dashboardStats,
        onSuccess: (response: any) => {
          const statsData = response.data?.stats || response.stats;
          if (statsData) {
            setStats(statsData);
          }
          setStatsLoading(false);
        },
        onFail: (error: any) => {
          setStatsLoading(false);
        },
      });

      // Load vendors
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
        },
        onFail: (error: any) => {
          console.log("Error fetching vendors:", error);
        },
      });
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalyticsData();
    setRefreshing(false);
  };

  useEffect(() => {
    if (user?.id) {
      loadAnalyticsData();
    }
  }, [user?.id]);

  // Calculate category distribution
  const getCategoryDistribution = () => {
    const categoryMap = new Map();
    vendors.forEach((vendor) => {
      const category = vendor.categoryId?.category_name || "Unknown";
      categoryMap.set(category, (categoryMap.get(category) || 0) + 1);
    });
    return Array.from(categoryMap.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  };

  // Calculate verification status
  const getVerificationStats = () => {
    const total = vendors.length;
    const approved = vendors.filter((v) => v.status === "approved").length;
    const pending = vendors.filter((v) => v.status === "pending").length;
    const rejected = vendors.filter((v) => v.status === "rejected").length;

    return { total, approved, pending, rejected };
  };

  // Calculate monthly trends (simplified)
  const getMonthlyTrends = () => {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        month: date.toLocaleDateString("en-US", { month: "short" }),
        vendors: Math.floor(Math.random() * 10) + 1, // Mock data
        payments: Math.floor(Math.random() * 50000) + 10000, // Mock data
      });
    }
    return months;
  };

  const categoryData = getCategoryDistribution();
  const verificationData = getVerificationStats();
  const monthlyTrends = getMonthlyTrends();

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
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <ThemedText style={styles.headerTitle}>Analytics</ThemedText>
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
        {/* Key Metrics */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Key Metrics</ThemedText>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Ionicons name="people" size={32} color="#2563EB" />
              <ThemedText style={styles.metricValue}>
                {stats.vendorCounts.totalVendors}
              </ThemedText>
              <ThemedText style={styles.metricLabel}>Total Vendors</ThemedText>
            </View>
            <View style={styles.metricCard}>
              <Ionicons name="checkmark-circle" size={32} color="#059669" />
              <ThemedText style={styles.metricValue}>
                {stats.vendorCounts.activeVendors}
              </ThemedText>
              <ThemedText style={styles.metricLabel}>Active Vendors</ThemedText>
            </View>
          </View>
        </View>

        {/* Vendor Status Distribution */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Vendor Status</ThemedText>
          <View style={styles.statusGrid}>
            <View style={[styles.statusCard, { backgroundColor: "#F0FDF4" }]}>
              <ThemedText style={styles.statusValue}>
                {verificationData.approved}
              </ThemedText>
              <ThemedText style={styles.statusLabel}>Approved</ThemedText>
            </View>
            <View style={[styles.statusCard, { backgroundColor: "#FEF3C7" }]}>
              <ThemedText style={styles.statusValue}>
                {verificationData.pending}
              </ThemedText>
              <ThemedText style={styles.statusLabel}>Pending</ThemedText>
            </View>
            <View style={[styles.statusCard, { backgroundColor: "#FEF2F2" }]}>
              <ThemedText style={styles.statusValue}>
                {verificationData.rejected}
              </ThemedText>
              <ThemedText style={styles.statusLabel}>Rejected</ThemedText>
            </View>
          </View>
        </View>

        {/* Category Distribution */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>
            Vendors by Category
          </ThemedText>
          <View style={styles.categoryContainer}>
            {categoryData.map((category, index) => {
              const percentage = (category.count / vendors.length) * 100;
              return (
                <View key={index} style={styles.categoryItem}>
                  <View style={styles.categoryInfo}>
                    <ThemedText style={styles.categoryName}>
                      {category.name}
                    </ThemedText>
                    <ThemedText style={styles.categoryCount}>
                      {category.count} vendors
                    </ThemedText>
                  </View>
                  <View style={styles.progressBar}>
                    <View
                      style={[styles.progressFill, { width: `${percentage}%` }]}
                    />
                  </View>
                  <ThemedText style={styles.categoryPercentage}>
                    {percentage.toFixed(1)}%
                  </ThemedText>
                </View>
              );
            })}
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
    gap: moderateScale(16),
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
  },
  headerTitle: {
    fontSize: moderateScale(24),
    fontWeight: FontWeights.bold,
    textAlign: "left",
    color: "#FFFFFF",
    lineHeight: moderateScale(32),
    marginLeft: horizontalScale(60),
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#FFFFFF",
    opacity: 0.8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: (screenWidth - 60) / 2,
    backgroundColor: Colors.light.surface,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    ...Shadows.sm,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },
  statusGrid: {
    flexDirection: "row",
    gap: 12,
  },
  statusCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statusValue: {
    fontSize: 20,
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
  },
  statusLabel: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  categoryContainer: {
    gap: 12,
  },
  categoryItem: {
    backgroundColor: Colors.light.surface,
    padding: 16,
    borderRadius: 12,
    ...Shadows.sm,
  },
  categoryInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: FontWeights.medium,
    color: Colors.light.text,
  },
  categoryCount: {
    fontSize: 12,
    color: Colors.light.textSecondary,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.light.background,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 4,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#2563EB",
    borderRadius: 3,
  },
  categoryPercentage: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    textAlign: "right",
  },
  trendsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 120,
    paddingHorizontal: 8,
  },
  trendItem: {
    flex: 1,
    alignItems: "center",
  },
  trendMonth: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginBottom: 8,
  },
  trendBars: {
    flexDirection: "row",
    gap: 4,
    height: 60,
    alignItems: "flex-end",
  },
  trendBar: {
    width: 20,
    height: "100%",
    backgroundColor: Colors.light.background,
    borderRadius: 2,
    overflow: "hidden",
  },
  trendBarFill: {
    width: "100%",
    borderRadius: 2,
  },
  trendValue: {
    fontSize: 10,
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  summaryContainer: {
    gap: 12,
  },
  summaryItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    padding: 16,
    borderRadius: 12,
    ...Shadows.sm,
  },
  summaryContent: {
    marginLeft: 12,
    flex: 1,
  },
  summaryTitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginTop: 2,
  },
});

export default AnalyticsScreen;
