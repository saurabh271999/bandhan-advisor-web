import { moderateScale } from "@/utils/matrix";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface CustomToastProps {
  text1?: string;
  text2?: string;
  type?: "success" | "error" | "info";
}

const CustomToast: React.FC<CustomToastProps> = ({
  text1,
  text2,
  type = "success",
}) => {
  let leftBarColor = "#4BB543";
  if (type === "error") leftBarColor = "#dc3545";
  else if (type === "info") leftBarColor = "#007bff";

  return (
    <View
      style={[
        styles.container,
        type === "success"
          ? styles.success
          : type === "error"
          ? styles.error
          : styles.info,
      ]}
    >
      <View style={[styles.leftBar, { backgroundColor: leftBarColor }]} />
      <View style={styles.contentWrapper}>
        {text1 ? <Text style={styles.text1}>{text1}</Text> : null}
        {text2 ? <Text style={styles.text2}>{text2}</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginHorizontal: 0,
    marginTop: 10,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    alignSelf: "center",
    width: "90%",
    maxWidth: 460,
  },
  leftBar: {
    width: 6,
    height: "100%",
    borderRadius: 6,
    backgroundColor: "#4BB543",
    marginRight: 12,
  },
  contentWrapper: {
    flex: 1,
  },
  text1: {
    fontWeight: "bold",
    fontSize: moderateScale(32),
    color: "#222",
    marginBottom: 2,
  },
  text2: {
    fontSize: moderateScale(20),
    color: "#5f5e5eff",
  },
  success: {
    borderLeftColor: "#4BB543",
  },
  error: {
    borderLeftColor: "#dc3545",
  },
  info: {
    borderLeftColor: "#007bff",
  },
});

export default CustomToast;
