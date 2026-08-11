import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  title: string;
  category: string;
  amount: string;
  date: string;
  onPress?: () => void;
};

export default function ExpenseCard({
  title,
  category,
  amount,
  date,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={onPress}
    >
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{title}</Text>

          <Text style={styles.category}>{category}</Text>

          <Text style={styles.amount}>
            💰 {amount}
          </Text>

          <Text style={styles.date}>
            📅 {date}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={24}
          color="#94a3b8"
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 18,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  title: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1e293b",
  },

  category: {
    marginTop: 6,
    color: "#64748b",
    fontSize: 14,
  },

  amount: {
    marginTop: 10,
    color: "#16a34a",
    fontWeight: "700",
  },

  date: {
    marginTop: 6,
    color: "#94a3b8",
  },
});