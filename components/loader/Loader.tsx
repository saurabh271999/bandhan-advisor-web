import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

interface LoaderProps {
  visible: boolean;
  message?: string;
  color?: string;
  size?: "small" | "large";
  containerStyle?: ViewStyle;
  messageStyle?: TextStyle;
}

const Loader: React.FC<LoaderProps> = ({
  visible,
  message = "Loading...",
  color = "#ffffff",
  size = "large",
  containerStyle,
  messageStyle,
}) => {
  if (!visible) return null;

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.loader}>
        <ActivityIndicator size={size} color={color} />
        <Text style={[styles.message, messageStyle]}>{message}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    width: "100%",
    height: "100%",
    zIndex: 10,
  },
  loader: {
    padding: 20,
    backgroundColor: "#333",
    borderRadius: 10,
    alignItems: "center",
  },
  message: {
    color: "#fff",
    marginTop: 10,
    fontSize: 16,
  },
});

export default Loader;
