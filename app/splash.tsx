import { images } from "@/assets/images";
import { useMobileAuth } from "@/hooks/useMobileAuth";
import { RootState } from "@/redux/store";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";

export default function SplashScreen() {
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);
  const { user, isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.user
  );
  const [isInitializing, setIsInitializing] = useState(true);
  const { initializeAuth } = useMobileAuth();

  // Debug image source
  console.log("🖼️ Splash icon source:", images.splashIcon);

  // Initialize authentication on app start
  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log("🚀 Starting app initialization...");

        // Small delay to ensure storage is ready
        await new Promise((resolve) => setTimeout(resolve, 100));

        // Initialize authentication (loads from storage and validates token)
        await initializeAuth();

        console.log("✅ App initialization completed");
        setIsInitializing(false);
      } catch (error) {
        console.error("❌ Error initializing app:", error);
        setIsInitializing(false);
      }
    };

    initializeApp();
  }, [initializeAuth]);

  // Handle navigation after initialization is complete
  useEffect(() => {
    if (!isInitializing) {
      // Start animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();

      // Navigate based on authentication status after a short delay
      const timer = setTimeout(() => {
        try {
          console.log("🔍 Navigation check:", {
            isAuthenticated,
            userRole: user?.role,
            userId: user?.id,
            userName: user?.name,
          });

          if (isAuthenticated && user?.role === "agent") {
            console.log("✅ User is authenticated, navigating to dashboard");
            router.replace("/agent/(tabs)/dashboard");
          } else {
            console.log("❌ User not authenticated, navigating to login");
            router.replace("/auth/login");
          }
        } catch (error) {
          console.error("Navigation error:", error);
          // Fallback navigation
          try {
            router.push("/auth/login");
          } catch (fallbackError) {
            console.error("Fallback navigation failed:", fallbackError);
          }
        }
      }, 2000); // Reduced delay since we're waiting for initialization

      return () => clearTimeout(timer);
    }
  }, [isInitializing, isAuthenticated, user?.role]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#667eea", "#764ba2", "#f093fb"]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.logoCircle}>
            <Image
              source={require("@/assets/images/bandhan-guru-logo-option.png")}
              style={styles.logo}
              contentFit="contain"
              transition={200}
              onLoad={() => console.log("✅ Splash icon loaded successfully")}
              onError={(error) => {
                console.error("❌ Splash icon failed to load:", error);
                console.log("Image source:", images.splashIcon);
              }}
              cachePolicy="memory-disk"
            />
          </View>

          {/* Loading indicator */}
          {isInitializing && (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Initializing...</Text>
            </View>
          )}
        </Animated.View>

        {/* Floating Elements */}
        <View style={styles.floatingElements}>
          <View style={[styles.floatingCircle, styles.circle1]} />
          <View style={[styles.floatingCircle, styles.circle2]} />
          <View style={[styles.floatingCircle, styles.circle3]} />
          <View style={[styles.floatingCircle, styles.circle4]} />
        </View>

        {/* Bottom Wave */}
        <View style={styles.bottomWave}>
          <LinearGradient
            colors={["rgba(255,255,255,0.1)", "rgba(255,255,255,0.05)"]}
            style={styles.waveGradient}
          />
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  logoContainer: {
    alignItems: "center",
    zIndex: 10,
  },
  logoCircle: {
    width: 300,
    height: 300,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  logo: {
    width: 250,
    height: 250,
  },
  textContainer: {
    alignItems: "center",
  },
  appName: {
    fontSize: 36,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 8,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: 16,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
    letterSpacing: 1,
  },
  floatingElements: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  floatingCircle: {
    position: "absolute",
    borderRadius: 50,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  circle1: {
    width: 80,
    height: 80,
    top: "15%",
    left: "10%",
  },
  circle2: {
    width: 60,
    height: 60,
    top: "25%",
    right: "15%",
  },
  circle3: {
    width: 100,
    height: 100,
    bottom: "20%",
    left: "5%",
  },
  circle4: {
    width: 40,
    height: 40,
    bottom: "35%",
    right: "20%",
  },
  bottomWave: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  waveGradient: {
    flex: 1,
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
  },
  loadingContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
  },
});
