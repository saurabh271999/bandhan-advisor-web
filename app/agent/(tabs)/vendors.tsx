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
  Dimensions,
  FlatList,
  Linking,
  Platform,
  RefreshControl,
  StyleSheet,
  TextInput,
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

const VendorsScreen = () => {
  const { user } = useRoleAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>([]);
  const { getQuery, loading } = useGetQuery();

  const isWeb = Platform.OS === "web";
  const { width } = Dimensions.get("window");
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  useEffect(() => {
    if (user?.id) {
      loadVendors();
    }
  }, [user?.id]);

  useEffect(() => {
    filterVendors();
  }, [searchQuery, selectedFilter, vendors]);

  const loadVendors = async () => {
    if (!user?.id) return;

    getQuery({
      url: apiUrls.vendors.getByAgent,
      onSuccess: (response: any) => {
        const vendorsData = response.data?.vendors || response.vendors || [];
        setVendors(vendorsData);
      },
      onFail: (error: any) => {
        console.log("Error fetching vendors:", error);
        Alert.alert("Error", "Failed to load vendors");
      },
    });
  };

  const filterVendors = () => {
    let filtered = vendors;

    if (searchQuery) {
      const queryLower = searchQuery.toLowerCase();
      filtered = filtered.filter((vendor) => {
        const searchableFields = [
          vendor.userName,
          vendor.businessName,
          vendor.servicesOffered,
          vendor.categoryId?.category_name,
          vendor.fullAddress,
        ];
        
        return searchableFields.some(field => 
          field?.toString().toLowerCase().includes(queryLower)
        );
      });
    }

    const filterMap: Record<string, (v: Vendor) => boolean> = {
      active: (v) => v.isActive,
      inactive: (v) => !v.isActive,
      verified: (v) => v.isVerified,
      unverified: (v) => !v.isVerified,
    };

    if (selectedFilter !== "all" && filterMap[selectedFilter]) {
      filtered = filtered.filter(filterMap[selectedFilter]);
    }

    setFilteredVendors(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadVendors();
    setRefreshing(false);
  };

  const handleVendorDetails = (vendor: Vendor) => {
    router.push(`/agent/vendor-details?id=${vendor._id}` as any);
  };

  const handleAddVendor = () => {
    router.push("/agent/add-vendores");
  };

  const handleCallVendor = (phone: string) => {
    if (!phone) {
      Alert.alert("Error", "Phone number not available");
      return;
    }
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmailVendor = (email: string) => {
    if (!email) {
      Alert.alert("Error", "Email not available");
      return;
    }
    Linking.openURL(`mailto:${email}`);
  };

  const handleOpenLocation = (address: string) => {
    if (!address) {
      Alert.alert("Error", "Location not available");
      return;
    }
    
    const encodedAddress = encodeURIComponent(address);
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

    Linking.openURL(googleMapsUrl).catch((error) => {
      console.log("Error opening Google Maps:", error);
      Alert.alert("Error", "Could not open location in Google Maps");
    });
  };

  const getNumColumns = () => {
    if (!isWeb) return 1;
    if (isDesktop) return 3;
    if (isTablet) return 2;
    return 1;
  };

  const renderVendorCard = ({ item: vendor }: { item: Vendor }) => (
    <TouchableOpacity
      style={[
        styles.vendorCard,
        isWeb && styles.webVendorCard,
        isDesktop && styles.desktopVendorCard,
        isTablet && styles.tabletVendorCard,
        !vendor.isActive && styles.inactiveVendorCard,
      ]}
      onPress={() => handleVendorDetails(vendor)}
    >
      <View style={styles.vendorCardContent}>
        {/* Status Badge at Top */}
        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusBadge,
              { 
                backgroundColor: vendor.isActive ? "#10B981" : "#EF4444",
                borderWidth: vendor.isActive ? 0 : 1,
                borderColor: vendor.isActive ? "transparent" : "#DC2626",
              },
            ]}
          >
            <Ionicons 
              name={vendor.isActive ? "checkmark-circle" : "close-circle"} 
              size={isMobile ? 10 : 12} 
              color="#FFFFFF" 
              style={{ marginRight: 2 }}
            />
            <ThemedText style={[styles.statusBadgeText, isMobile && styles.mobileStatusText]}>
              {vendor.isActive ? "Active" : "Inactive"}
            </ThemedText>
          </View>
        </View>

        <View style={[styles.vendorHeader, isMobile && styles.mobileVendorHeader]}>
          <View style={styles.vendorInfo}>
            <ThemedText style={[styles.vendorName, isMobile && styles.mobileVendorName]} numberOfLines={1}>
              {vendor.businessName}
            </ThemedText>
            <ThemedText style={styles.vendorOwner} numberOfLines={1}>
              Owner: {vendor.userName}
            </ThemedText>
            <ThemedText style={styles.vendorType} numberOfLines={1}>
              {vendor.categoryId?.category_name || vendor.servicesOffered}
            </ThemedText>
          </View>
          <View style={[styles.vendorActions, isMobile && styles.mobileVendorActions]}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleCallVendor(vendor?.mobileNumber || "")}
            >
              <Ionicons name="call" size={18} color="#2563EB" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleEmailVendor(vendor?.emailId || "")}
            >
              <Ionicons name="mail" size={18} color="#059669" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.vendorLocation}
          onPress={() =>
            handleOpenLocation(vendor.fullAddress || vendor.mapLocation || "")
          }
          activeOpacity={0.7}
        >
          <Ionicons
            name="location"
            size={14}
            color={Colors.light.textSecondary}
          />
          <ThemedText style={styles.locationText} numberOfLines={2}>
            {vendor.fullAddress ||
              vendor.mapLocation ||
              "Location not specified"}
          </ThemedText>
          <Ionicons
            name="open-outline"
            size={16}
            color={Colors.light.textSecondary}
            style={styles.openIcon}
          />
        </TouchableOpacity>

        <View style={styles.vendorFooter}>
          <ThemedText style={styles.joinedDate}>
            Joined {new Date(vendor.joiningDate).toLocaleDateString()}
          </ThemedText>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons
        name="people-outline"
        size={64}
        color={Colors.light.textSecondary}
      />
      <ThemedText style={styles.emptyTitle}>No vendors found</ThemedText>
      <ThemedText style={styles.emptySubtitle}>
        {searchQuery || selectedFilter !== "all"
          ? "Try adjusting your search or filter"
          : "Add your first vendor to get started"}
      </ThemedText>
      {!searchQuery && selectedFilter === "all" && (
        <TouchableOpacity
          style={styles.addFirstButton}
          onPress={handleAddVendor}
        >
          <LinearGradient
            colors={["#2563EB", "#3B82F6"]}
            style={styles.addFirstGradient}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <ThemedText style={styles.addFirstText}>
              Add First Vendor
            </ThemedText>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <Loader visible={loading} />
      
      {/* Header */}
      <LinearGradient
        colors={["#2563EB", "#3B82F6"]}
        style={[styles.header, isWeb && styles.webHeader]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={[styles.headerContent, isWeb && styles.webHeaderContent]}>
          <View style={styles.headerTop}>
            <View>
              <ThemedText style={styles.welcomeText}>
                Vendors Management
              </ThemedText>
              <ThemedText style={styles.userName}>
                {filteredVendors.length} {filteredVendors.length === 1 ? 'vendor' : 'vendors'}
              </ThemedText>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddVendor}
            >
              <Ionicons name="add" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Search and Filter */}
      <View style={[styles.searchContainer, isWeb && styles.webSearchContainer]}>
        <View style={styles.searchInputContainer}>
          <Ionicons
            name="search"
            size={20}
            color={Colors.light.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search vendors..."
            placeholderTextColor={Colors.light.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={Colors.light.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filterContainer}>
          {["all", "active", "inactive"].map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterButton,
                selectedFilter === filter && styles.filterButtonActive,
                isMobile && styles.mobileFilterButton,
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <ThemedText
                style={[
                  styles.filterButtonText,
                  selectedFilter === filter && styles.filterButtonTextActive,
                  isMobile && styles.mobileFilterButtonText,
                ]}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Vendors List */}
      <FlatList
        data={filteredVendors}
        renderItem={renderVendorCard}
        keyExtractor={(item) => item._id}
        key={getNumColumns()}
        numColumns={getNumColumns()}
        columnWrapperStyle={isWeb && getNumColumns() > 1 ? styles.columnWrapper : undefined}
        contentContainerStyle={[
          styles.listContainer,
          isWeb && styles.webListContainer,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  webHeader: {
    paddingTop: 30,
  },
  headerContent: {
    gap: 16,
  },
  webHeaderContent: {
    maxWidth: 1200,
    width: "100%",
    alignSelf: "center",
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  welcomeText: {
    fontSize: FontSizes.md,
    color: "#FFFFFF",
    opacity: 0.9,
  },
  userName: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: "#FFFFFF",
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: Colors.light.background,
  },
  webSearchContainer: {
    maxWidth: 1200,
    width: "100%",
    alignSelf: "center",
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(10),
    minHeight: verticalScale(48),
    marginBottom: verticalScale(16),
    ...Shadows.sm,
  },
  searchInput: {
    flex: 1,
    marginLeft: horizontalScale(12),
    fontSize: FontSizes.md,
    color: Colors.light.text,
  },
  filterContainer: {
    flexDirection: "row",
    gap: moderateScale(12),
    justifyContent: "center",
    flexWrap: "wrap",
  },
  filterButton: {
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(12),
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.light.surface,
    borderWidth: 2,
    borderColor: Colors.light.border,
    minWidth: 80,
    alignItems: "center",
    ...Shadows.sm,
  },
  filterButtonActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
    ...Shadows.md,
  },
  filterButtonText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: Colors.light.textSecondary,
  },
  filterButtonTextActive: {
    color: "#FFFFFF",
    fontWeight: FontWeights.bold,
  },
  mobileFilterButton: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(10),
    minWidth: 70,
  },
  mobileFilterButtonText: {
    fontSize: FontSizes.sm,
  },
  listContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(20),
  },
  webListContainer: {
    maxWidth: 1200,
    width: "100%",
    alignSelf: "center",
  },
  columnWrapper: {
    gap: 16,
    justifyContent: "flex-start",
  },
  vendorCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    marginTop: verticalScale(24),
    ...Shadows.md,
  },
  webVendorCard: {
    flex: 1,
    maxWidth: "100%",
  },
  tabletVendorCard: {
    maxWidth: "48%",
  },
  desktopVendorCard: {
    maxWidth: "32%",
  },
  inactiveVendorCard: {
    opacity: 0.7,
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
  vendorCardContent: {
    padding: moderateScale(16),
  },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: verticalScale(8),
  },
  vendorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: verticalScale(12),
  },
  mobileVendorHeader: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
  vendorInfo: {
    flex: 1,
    marginRight: 8,
  },
  vendorTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(4),
  },
  vendorName: {
    fontSize: moderateScale(18),
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    flex: 1,
    marginRight: 8,
    lineHeight: moderateScale(22),
  },
  mobileVendorName: {
    fontSize: moderateScale(14),
    lineHeight: moderateScale(18),
  },
  statusBadge: {
    flexDirection: "row",
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    borderRadius: BorderRadius.sm,
    minWidth: 60,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.sm,
  },
  statusBadgeText: {
    fontSize: moderateScale(10),
    fontWeight: FontWeights.bold,
    color: "#FFFFFF",
    textAlign: "center",
  },
  mobileStatusText: {
    fontSize: moderateScale(9),
  },
  vendorOwner: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    marginBottom: verticalScale(4),
    fontWeight: FontWeights.medium,
  },
  vendorType: {
    fontSize: FontSizes.sm,
    color: Colors.light.textTertiary,
    marginBottom: verticalScale(8),
  },
  vendorActions: {
    flexDirection: "row",
    gap: moderateScale(8),
  },
  mobileVendorActions: {
    marginTop: verticalScale(8),
    alignSelf: "flex-end",
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.background,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.sm,
  },
  vendorLocation: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(12),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(8),
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.light.background,
  },
  locationText: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginLeft: horizontalScale(4),
    flex: 1,
  },
  openIcon: {
    marginLeft: horizontalScale(4),
  },
  vendorFooter: {
    alignItems: "center",
    paddingTop: verticalScale(12),
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  joinedDate: {
    fontSize: FontSizes.sm,
    color: Colors.light.textTertiary,
    textAlign: "center",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(60),
  },
  emptyTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginBottom: verticalScale(24),
    paddingHorizontal: 20,
  },
  addFirstButton: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  addFirstGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: horizontalScale(24),
    paddingVertical: verticalScale(12),
    gap: moderateScale(8),
  },
  addFirstText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
  },
});

export default VendorsScreen;