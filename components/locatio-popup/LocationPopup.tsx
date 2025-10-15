import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// ...existing code...

import { images } from "@/assets/images/index";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/matrix";
import type { LocationObject } from "expo-location";

const { width } = Dimensions.get("window");
type LocationPopupProps = {
  visible?: boolean;
  onAllow?: (locationObj: LocationObject | null) => void;
  onDeny?: () => void;
};

const LocationPopup = ({
  visible = true,
  onAllow,
  onDeny,
}: LocationPopupProps) => {
  const [location, setLocation] = useState<LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  // Handler for Allow button to pass location
  const handleAllow = () => {
    console.log("LocationPopup location:", location);
    if (location && onAllow) {
      onAllow(location);
    } else if (onAllow) {
      onAllow(null);
    }
  };

  const region =
    location && location.coords
      ? {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }
      : {
          latitude: 13.03297,
          longitude: 80.18653,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <Text style={styles.title}>
            Allow Kalco to access your live location to track
          </Text>
          <View style={styles.mapContainer}>
            <Image source={images.MapImage} style={styles.map} />
            <Image source={images.LocationIcon} style={styles.locationIcon} />
          </View>
          <TouchableOpacity style={styles.allowBtn} onPress={handleAllow}>
            <Text style={styles.allowText}>Allow Permission</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.denyBtn} onPress={onDeny}>
            <Text style={styles.denyText}>Deny</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  popup: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(10),
    padding: moderateScale(24),
    width: width * 0.9,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: horizontalScale(0), height: verticalScale(2) },
    shadowOpacity: 0.2,
    shadowRadius: moderateScale(8),
    elevation: 5,
  },
  title: {
    fontSize: moderateScale(20),
    fontWeight: "500",
    textAlign: "center",
    marginBottom: verticalScale(16),
    fontFamily: "Poppins-Medium",
  },
  mapContainer: {
    width: "100%",
    height: verticalScale(200),
    borderRadius: moderateScale(12),
    overflow: "hidden",
    marginBottom: verticalScale(24),
  },
  map: {
    width: "100%",
    height: "100%",
  },
  locationIcon: {
    position: "absolute",
    left: "50%",
    top: "50%",
    transform: [{ translateX: -24 }, { translateY: -24 }],
    width: horizontalScale(40),
    height: verticalScale(40),
  },
  allowBtn: {
    backgroundColor: "#2952E3",
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(14),
    width: "100%",
    marginBottom: verticalScale(12),
    alignItems: "center",
  },
  allowText: {
    color: "#fff",
    fontSize: moderateScale(18),
    fontFamily: "Poppins-Medium",
    fontWeight: "600",
  },
  denyBtn: {
    borderColor: "#2952E3",
    borderWidth: 1.5,
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(14),
    width: "100%",
    alignItems: "center",
  },
  denyText: {
    color: "#2952E3",
    fontSize: moderateScale(18),
    fontFamily: "Poppins-Medium",
    fontWeight: "600",
  },
});

export default LocationPopup;
