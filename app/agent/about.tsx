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
import {
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

interface Statistic {
  id: string;
  value: string;
  label: string;
  icon: string;
}

export default function AboutScreen() {
  const { user } = useMobileAuth();

  const statistics: Statistic[] = [
    {
      id: "1",
      value: "10K+",
      label: "Happy Customers",
      icon: "people",
    },
    {
      id: "2",
      value: "500+",
      label: "Verified Vendors",
      icon: "storefront",
    },
    {
      id: "3",
      value: "50+",
      label: "Cities Covered",
      icon: "location",
    },
    {
      id: "4",
      value: "4.8★",
      label: "Average Rating",
      icon: "star",
    },
  ];

  const teamMembers: TeamMember[] = [
    {
      id: "1",
      name: "Rajesh Kumar",
      role: "Founder & CEO",
      avatar: "person",
    },
    {
      id: "2",
      name: "Priya Sharma",
      role: "CTO",
      avatar: "person",
    },
    {
      id: "3",
      name: "Amit Singh",
      role: "Head of Operations",
      avatar: "person",
    },
    {
      id: "4",
      name: "Sneha Patel",
      role: "Head of Marketing",
      avatar: "person",
    },
  ];

  const handleBack = () => {
    router.back();
  };

  const handleSocialPress = (platform: string) => {
    const urls = {
      facebook: "https://facebook.com/bandhan",
      twitter: "https://twitter.com/bandhan",
      instagram: "https://instagram.com/bandhan",
      linkedin: "https://linkedin.com/company/bandhan",
    };

    if (urls[platform as keyof typeof urls]) {
      Linking.openURL(urls[platform as keyof typeof urls]);
    }
  };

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
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <ThemedText style={styles.headerTitle}>
              About Bandhan Guru
            </ThemedText>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.logoContainer}>
            <Ionicons name="storefront" size={60} color={Colors.light.agent} />
          </View>
          <ThemedText style={styles.heroTitle}>Bandhan Guru</ThemedText>
          <ThemedText style={styles.heroSubtitle}>
            Bandhan Guru is not just a service platform—it is a community of
            wedding professionals, working together to create memorable
            experiences for couples and families.
          </ThemedText>
        </View>

        {/* Statistics */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Our Impact</ThemedText>
          <View style={styles.statsGrid}>
            {statistics.map((stat) => (
              <View key={stat.id} style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Ionicons
                    name={stat.icon as any}
                    size={24}
                    color={Colors.light.agent}
                  />
                </View>
                <ThemedText style={styles.statValue}>{stat.value}</ThemedText>
                <ThemedText style={styles.statLabel}>{stat.label}</ThemedText>
              </View>
            ))}
          </View>
        </View>

        {/* Mission & Vision */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Our Mission</ThemedText>
          <View style={styles.missionCard}>
            <ThemedText style={styles.missionText}>
              To become the trusted wedding ecosystem in India, where every
              vendor whether a large banquet hall or a local decorator has the
              opportunity to showcase their services and reach thousands of
              potential clients.
            </ThemedText>
          </View>

          <ThemedText style={styles.sectionTitle}>Our Vision</ThemedText>
          <View style={styles.visionCard}>
            <ThemedText style={styles.visionText}>
              Connect Vendors with Customers: Simplify wedding planning by
              giving customers a platform to compare, select, and book vendors
              easily. • Empower Small Businesses: Give small vendors the
              visibility and credibility they deserve without the need for
              expensive websites or marketing campaigns. • Build Trust: Every
              vendor listed on Bandhan Guru is verified with Aadhaar, PAN, and
              Google Maps location, ensuring customers can trust their services.
              • Boost Business Growth: Help vendors increase inquiries,
              bookings, and revenue through high visibility and targeted
              exposure.
            </ThemedText>
          </View>
        </View>

        {/* Values */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Our Values</ThemedText>
          <View style={styles.valuesContainer}>
            <View style={styles.valueItem}>
              <View style={styles.valueIcon}>
                <Ionicons
                  name="shield-checkmark"
                  size={24}
                  color={Colors.light.success}
                />
              </View>
              <View style={styles.valueContent}>
                <ThemedText style={styles.valueTitle}>
                  Trust & Safety
                </ThemedText>
                <ThemedText style={styles.valueDescription}>
                  Every vendor is verified and background checked for your peace
                  of mind
                </ThemedText>
              </View>
            </View>

            <View style={styles.valueItem}>
              <View style={styles.valueIcon}>
                <Ionicons name="star" size={24} color={Colors.light.warning} />
              </View>
              <View style={styles.valueContent}>
                <ThemedText style={styles.valueTitle}>
                  High Visibility
                </ThemedText>
                <ThemedText style={styles.valueDescription}>
                  Thousands of potential customers browse our platform daily.
                  Your business will be seen by people actively searching for
                  wedding services.{" "}
                </ThemedText>
              </View>
            </View>

            <View style={styles.valueItem}>
              <View style={styles.valueIcon}>
                <Ionicons name="people" size={24} color={Colors.light.info} />
              </View>
              <View style={styles.valueContent}>
                <ThemedText style={styles.valueTitle}>
                  Business Growth
                </ThemedText>
                <ThemedText style={styles.valueDescription}>
                  More exposure → more inquiries → more bookings. Small and
                  local vendors can now compete with bigger players.{" "}
                </ThemedText>
              </View>
            </View>

            <View style={styles.valueItem}>
              <View style={styles.valueIcon}>
                <Ionicons name="flash" size={24} color={Colors.light.agent} />
              </View>
              <View style={styles.valueContent}>
                <ThemedText style={styles.valueTitle}>
                  Professional Credibility
                </ThemedText>
                <ThemedText style={styles.valueDescription}>
                  Being verified by Bandhan Guru makes your business look
                  professional and reliable.
                </ThemedText>
              </View>
            </View>

            <View style={styles.valueItem}>
              <View style={styles.valueIcon}>
                <Ionicons name="globe" size={24} color={Colors.light.agent} />
              </View>
              <View style={styles.valueContent}>
                <ThemedText style={styles.valueTitle}>
                  Digital Presence Without Extra Cost
                </ThemedText>
                <ThemedText style={styles.valueDescription}>
                  Vendors without websites or social media profiles get an
                  instant online identity on our platform.
                </ThemedText>
              </View>
            </View>

            <View style={styles.valueItem}>
              <View style={styles.valueIcon}>
                <Ionicons
                  name="contrast"
                  size={24}
                  color={Colors.light.agent}
                />
              </View>
              <View style={styles.valueContent}>
                <ThemedText style={styles.valueTitle}>
                  Fair Competition
                </ThemedText>
                <ThemedText style={styles.valueDescription}>
                  Big halls and small service providers coexist on the platform,
                  giving customers the freedom to choose based on quality,
                  reviews, and price.
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Team Section */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Meet Our Team</ThemedText>
          <View style={styles.teamGrid}>
            {teamMembers.map((member) => (
              <View key={member.id} style={styles.teamCard}>
                <View style={styles.teamAvatar}>
                  <Ionicons
                    name={member.avatar as any}
                    size={32}
                    color={Colors.light.agent}
                  />
                </View>
                <ThemedText style={styles.teamName}>{member.name}</ThemedText>
                <ThemedText style={styles.teamRole}>{member.role}</ThemedText>
              </View>
            ))}
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Get in Touch</ThemedText>
          <View style={styles.contactContainer}>
            <TouchableOpacity
              style={styles.contactItem}
              onPress={() => Linking.openURL("tel:+918383043343")}
            >
              <Ionicons name="call" size={24} color={Colors.light.agent} />
              <ThemedText style={styles.contactText}>+91 8383043343</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactItem}
              onPress={() => Linking.openURL("mailto:info@bandhanguru.com")}
            >
              <Ionicons name="mail" size={24} color={Colors.light.agent} />
              <ThemedText style={styles.contactText}>
                info@bandhanguru.com
              </ThemedText>
            </TouchableOpacity>

            {/* <TouchableOpacity
              style={styles.contactItem}
              onPress={() => Linking.openURL("https://bandhan.com")}
            >
              <Ionicons name="globe" size={24} color={Colors.light.vendor} />
              <ThemedText style={styles.contactText}>
                www.bandhan.com
              </ThemedText>
            </TouchableOpacity> */}
          </View>
        </View>

        {/* Social Media */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Follow Us</ThemedText>
          <View style={styles.socialContainer}>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialPress("facebook")}
            >
              <Ionicons name="logo-facebook" size={24} color="#1877F2" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialPress("twitter")}
            >
              <Ionicons name="logo-twitter" size={24} color="#1DA1F2" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialPress("instagram")}
            >
              <Ionicons name="logo-instagram" size={24} color="#E4405F" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialPress("linkedin")}
            >
              <Ionicons name="logo-linkedin" size={24} color="#0077B5" />
            </TouchableOpacity>
          </View>
        </View>

        {/* App Version */}
        <View style={styles.versionSection}>
          <ThemedText style={styles.versionText}>Version 1.0.0</ThemedText>
          <ThemedText style={styles.copyrightText}>
            © 2025 Bandhan Guru. All rights reserved.
          </ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTextContainer: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 16,
  },
  headerTitle: {
    fontSize: moderateScale(22),
    fontWeight: FontWeights.bold,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  headerIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  heroSection: {
    alignItems: "center",
    paddingVertical: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  logoContainer: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    backgroundColor: Colors.light.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(20),
    ...Shadows.md,
  },
  heroTitle: {
    fontSize: moderateScale(26),
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    marginBottom: verticalScale(8),
  },
  heroSubtitle: {
    fontSize: FontSizes.md,
    color: Colors.light.textSecondary,
    textAlign: "center",
    lineHeight: 24,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  sectionTitle: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.light.text,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    width: "48%",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: moderateScale(16),
    alignItems: "center",
    ...Shadows.sm,
  },
  statIcon: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: Colors.light.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  statValue: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: Colors.light.agent,
    marginBottom: verticalScale(4),
  },
  statLabel: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  missionCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: moderateScale(10),
    marginBottom: verticalScale(20),
    ...Shadows.sm,
  },
  missionText: {
    fontSize: FontSizes.md,
    color: Colors.light.text,
    lineHeight: 22,
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  visionCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: moderateScale(10),
    ...Shadows.sm,
  },
  visionText: {
    fontSize: FontSizes.md,
    color: Colors.light.text,
    lineHeight: 22,
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  valuesContainer: {
    gap: 16,
  },
  valueItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: moderateScale(16),
    ...Shadows.sm,
  },
  valueIcon: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: Colors.light.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: horizontalScale(12),
  },
  valueContent: {
    flex: 1,
  },
  valueTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: verticalScale(4),
  },
  valueDescription: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    lineHeight: 20,
  },
  teamGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  teamCard: {
    width: "48%",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: moderateScale(16),
    alignItems: "center",
    ...Shadows.sm,
  },
  teamAvatar: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    backgroundColor: Colors.light.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(12),
  },
  teamName: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: verticalScale(4),
    textAlign: "center",
  },
  teamRole: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  contactContainer: {
    gap: 12,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: moderateScale(16),
    ...Shadows.sm,
  },
  contactText: {
    fontSize: FontSizes.md,
    color: Colors.light.text,
    marginLeft: horizontalScale(12),
  },
  socialContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: 16,
  },
  socialButton: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: Colors.light.surface,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.sm,
  },
  versionSection: {
    alignItems: "center",
    paddingVertical: verticalScale(30),
    paddingHorizontal: horizontalScale(20),
    marginBottom: verticalScale(20),
  },
  versionText: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    marginBottom: verticalScale(8),
  },
  copyrightText: {
    fontSize: FontSizes.sm,
    color: Colors.light.textTertiary,
  },
});
