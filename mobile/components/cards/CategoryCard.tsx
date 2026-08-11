import { View, Text, StyleSheet } from "react-native";

type Props = {
  title: string;
  value: string;
};

export default function CategoryCard({
  title,
  value,
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 15,
    marginBottom: 12,

    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },

  title: {
    color: "#64748b",
    fontSize: 15,
  },

  value: {
    color: "#2563eb",
    fontWeight: "700",
    fontSize: 16,
  },
});