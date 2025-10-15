import { useState, useEffect } from "react";
import * as Location from "expo-location";
import { Alert } from "react-native";

export const useLocation = () => {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [modalType, setModalType] = useState("permission");

  const requestLocationPermission = async () => {
    try {
      setLoading(true);

      // Check if location services are enabled
      const serviceEnabled = await Location.hasServicesEnabledAsync();
      if (!serviceEnabled) {
        setModalType("services");
        setShowLocationModal(true);
        setError("Location services are disabled");
        return false;
      }

      // Request foreground permission
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setModalType("permission");
        setShowLocationModal(true);
        setError("Location permission denied");
        return false;
      }

      setPermissionGranted(true);
      return true;
    } catch (err) {
      setError(err.message);
      setModalType("permission");
      setShowLocationModal(true);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    if (!permissionGranted) {
      const granted = await requestLocationPermission();
      if (!granted) return null;
    }

    try {
      setLoading(true);
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation(currentLocation);
      return currentLocation;
    } catch (err) {
      setError(err.message);
      setModalType("permission");
      setShowLocationModal(true);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getAddressFromCoordinates = async (latitude, longitude) => {
    try {
      const addresses = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (addresses.length > 0) {
        const address = addresses[0];
        return {
          street: address.street,
          city: address.city,
          region: address.region,
          country: address.country,
          postalCode: address.postalCode,
          formattedAddress: `${address.street || ""}, ${address.city || ""}, ${
            address.region || ""
          }`.replace(/^,\s*|,\s*$/g, ""),
        };
      }
      return null;
    } catch (err) {
      console.error("Reverse geocoding error:", err);
      return null;
    }
  };

  // Auto-request permission on mount
  useEffect(() => {
    const checkPermission = async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === "granted") {
        setPermissionGranted(true);
      } else {
        // Show permission request popup when app opens
        setTimeout(() => {
          requestLocationPermission();
        }, 1000); // Delay to let the app load first
      }
    };

    checkPermission();
  }, []);

  const handleModalRequestPermission = async () => {
    setShowLocationModal(false);
    await requestLocationPermission();
  };

  const handleModalCancel = () => {
    setShowLocationModal(false);
  };

  return {
    location,
    loading,
    error,
    permissionGranted,
    showLocationModal,
    modalType,
    requestLocationPermission,
    getCurrentLocation,
    getAddressFromCoordinates,
    handleModalRequestPermission,
    handleModalCancel,
  };
};
