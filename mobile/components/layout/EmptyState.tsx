import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  title: string;
  subtitle?: string;
};

export default function EmptyState({
  title,
  subtitle,
}: Props) {
  return (
    <View style={styles.container}>
      <Ionicons
        name="folder-open-outline"
        size={70}
        color="#cbd5e1"
      />

      <Text style={styles.title}>
        {title}
      </Text>

      {subtitle && (
        <Text style={styles.subtitle}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 50,
    alignItems: "center",
  },

  title: {
    marginTop: 15,
    fontSize: 18,
    fontWeight: "700",
    color: "#475569",
  },

  subtitle: {
    marginTop: 8,
    color: "#94a3b8",
    textAlign: "center",
    paddingHorizontal: 30,
  },
});