import { memo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import type { Expense } from "../../services/finance";
import { formatDate, formatMoney } from "../../utils/format";
import Colors from "../../theme/colors";

function ExpenseCard({ expense: e }: { expense: Expense }) {
    return (
        <Pressable
            onPress={() => router.push(`/finance/${e.id}`)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${e.description}, ${formatMoney(e.amount)}, ${formatDate(e.expense_date)}`}
        >
            <View style={styles.icon}>
                <Ionicons name="arrow-up" size={18} color={Colors.error} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.title} numberOfLines={1}>{e.description}</Text>
                <View style={styles.meta}>
                    <Text style={styles.metaText} numberOfLines={1}>{e.category_name}</Text>
                    <Text style={styles.dot}>·</Text>
                    <Text style={styles.metaText}>{formatDate(e.expense_date)}</Text>
                </View>
                {e.supplier ? <Text style={styles.supplier} numberOfLines={1}>{e.supplier}</Text> : null}
            </View>
            <Text style={styles.amount} numberOfLines={1}>
                −{formatMoney(e.amount, false)}
                <Text style={styles.mt}> MT</Text>
            </Text>
        </Pressable>
    );
}

export default memo(ExpenseCard);

const styles = StyleSheet.create({
    card: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        marginBottom: 12,
        borderRadius: 18,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    pressed: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    icon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(179,38,30,0.10)" },
    title: { fontSize: 15, fontWeight: "700", color: Colors.ink },
    meta: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 3 },
    metaText: { fontSize: 13, color: Colors.muted, flexShrink: 1 },
    dot: { color: "#B5A898" },
    supplier: { fontSize: 12, color: Colors.muted, marginTop: 2 },
    amount: { fontSize: 16, fontWeight: "800", color: Colors.error, maxWidth: 140 },
    mt: { fontSize: 12, fontWeight: "700", color: Colors.error },
});