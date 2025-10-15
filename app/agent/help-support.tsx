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
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  isExpanded: boolean;
}

interface ContactMethod {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  action: () => void;
  color: string;
}

export default function HelpSupportScreen() {
  const { user } = useMobileAuth();
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);

  const faqData: FAQItem[] = [
    {
      id: "1",
      question: "How do I add new services to my vendor profile?",
      answer:
        "To add new services, go to your dashboard and tap on 'Add Services'. Fill in the service details, pricing, and availability. Your services will be reviewed and approved within 24 hours.",
      isExpanded: false,
    },
    {
      id: "2",
      question: "How do I manage my bookings and appointments?",
      answer:
        "All your bookings appear in the 'Dashboard' tab. You can view, accept, or reschedule appointments. You'll receive notifications for new bookings and can set your availability preferences.",
      isExpanded: false,
    },
    {
      id: "3",
      question: "What are the payment terms and how do I get paid?",
      answer:
        "Payments are processed weekly every Friday. You'll receive 85% of the service amount, with 15% going to platform fees. Payments are transferred directly to your registered bank account.",
      isExpanded: false,
    },
    {
      id: "4",
      question: "How can I improve my vendor rating?",
      answer:
        "Maintain high-quality service, respond quickly to customer inquiries, arrive on time, and follow up after service completion. Customer reviews directly impact your rating and visibility.",
      isExpanded: false,
    },
    {
      id: "5",
      question: "What if I need to cancel a booking?",
      answer:
        "You can cancel bookings up to 2 hours before the scheduled time without penalty. Cancellations within 2 hours may affect your rating. Always communicate with customers about any changes.",
      isExpanded: false,
    },
    {
      id: "6",
      question: "How do I update my business information?",
      answer:
        "Go to your Profile tab and tap on 'Personal Information'. You can update your business name, description, contact details, and service areas from there.",
      isExpanded: false,
    },
  ];

  const contactMethods: ContactMethod[] = [
    {
      id: "1",
      title: "Call Support",
      subtitle: "24/7 Customer Support",
      icon: "call",
      color: Colors.light.success,
      action: () => {
        Linking.openURL("tel:+918383043343");
      },
    },
    {
      id: "2",
      title: "Email Support",
      subtitle: "info@bandhanguru.com",
      icon: "mail",
      color: Colors.light.info,
      action: () => {
        Linking.openURL("mailto:info@bandhanguru.com");
      },
    },
  ];

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const handleBack = () => {
    router.back();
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
            <ThemedText style={styles.headerTitle}>Help & Support</ThemedText>
          </View>
          <View style={styles.headerIconContainer}>
            <Ionicons name="help-circle" size={32} color="#FFFFFF" />
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quick Actions */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Quick Actions</ThemedText>
          <View style={styles.quickActionsGrid}>
            {contactMethods.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={styles.quickActionCard}
                onPress={method.action}
              >
                <View
                  style={[
                    styles.quickActionIcon,
                    { backgroundColor: method.color },
                  ]}
                >
                  <Ionicons
                    name={method.icon as any}
                    size={24}
                    color="#FFFFFF"
                  />
                </View>
                <ThemedText style={styles.quickActionTitle}>
                  {method.title}
                </ThemedText>
                <ThemedText style={styles.quickActionSubtitle}>
                  {method.subtitle}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>
            Frequently Asked Questions
          </ThemedText>
          <View style={styles.faqContainer}>
            {faqData.map((faq) => (
              <View key={faq.id} style={styles.faqItem}>
                <TouchableOpacity
                  style={styles.faqQuestion}
                  onPress={() => toggleFAQ(faq.id)}
                >
                  <ThemedText style={styles.faqQuestionText}>
                    {faq.question}
                  </ThemedText>
                  <Ionicons
                    name={
                      expandedFAQ === faq.id ? "chevron-up" : "chevron-down"
                    }
                    size={20}
                    color={Colors.light.vendor}
                  />
                </TouchableOpacity>
                {expandedFAQ === faq.id && (
                  <View style={styles.faqAnswer}>
                    <ThemedText style={styles.faqAnswerText}>
                      {faq.answer}
                    </ThemedText>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Emergency Contact */}
        <View style={styles.emergencySection}>
          <View style={styles.emergencyCard}>
            <View style={styles.emergencyIcon}>
              <Ionicons name="warning" size={24} color="#DC2626" />
            </View>
            <View style={styles.emergencyContent}>
              <ThemedText style={styles.emergencyTitle}>
                Emergency Support
              </ThemedText>
              <ThemedText style={styles.emergencySubtitle}>
                For urgent issues, call our 24/7 emergency line
              </ThemedText>
              <TouchableOpacity
                style={styles.emergencyButton}
                onPress={() => Linking.openURL("tel:+918383043343")}
              >
                <Ionicons name="call" size={16} color="#FFFFFF" />
                <ThemedText style={styles.emergencyButtonText}>
                  Call Now
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>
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
  headerSubtitle: {
    fontSize: FontSizes.md,
    color: "#FFFFFF",
    opacity: 0.9,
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
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickActionCard: {
    width: "48%",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: moderateScale(16),
    alignItems: "center",
    ...Shadows.sm,
  },
  quickActionIcon: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  quickActionTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: verticalScale(4),
    textAlign: "center",
  },
  quickActionSubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  faqContainer: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    ...Shadows.sm,
  },
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  faqQuestion: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: moderateScale(16),
  },
  faqQuestionText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.light.text,
    flex: 1,
    marginRight: horizontalScale(12),
  },
  faqAnswer: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: moderateScale(16),
  },
  faqAnswerText: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
    lineHeight: 20,
  },
  resourceCards: {
    gap: 12,
  },
  resourceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: moderateScale(16),
    ...Shadows.sm,
  },
  resourceIcon: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: Colors.light.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: horizontalScale(12),
  },
  resourceContent: {
    flex: 1,
  },
  resourceTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: Colors.light.text,
    marginBottom: verticalScale(2),
  },
  resourceSubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.light.textSecondary,
  },
  emergencySection: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  emergencyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: BorderRadius.lg,
    padding: moderateScale(16),
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  emergencyIcon: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: horizontalScale(12),
  },
  emergencyContent: {
    flex: 1,
  },
  emergencyTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: "#DC2626",
    marginBottom: verticalScale(2),
  },
  emergencySubtitle: {
    fontSize: FontSizes.sm,
    color: "#B91C1C",
    marginBottom: verticalScale(8),
  },
  emergencyButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DC2626",
    borderRadius: BorderRadius.md,
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    alignSelf: "flex-start",
  },
  emergencyButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: "#FFFFFF",
    marginLeft: horizontalScale(4),
  },
});
