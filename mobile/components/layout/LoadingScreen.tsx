import { View, ActivityIndicator, Text, StyleSheet } from "react-native";

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <ActivityIndicator
        size="large"
        color="#2563eb"
      />

      <Text style={styles.text}>
        A carregar...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f4f7fb",
  },

  text: {
    marginTop: 15,
    color: "#64748b",
    fontSize: 16,
  },
});