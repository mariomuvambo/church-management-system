import { memo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { PAYMENT_META, type Contribution } from "../../services/contributions";
import { formatDate, formatMoney } from "../../utils/format";
import Colors from "../../theme/colors";

type Props = {
    contribution: Contribution;
    // Na vista do próprio membro não é preciso repetir o nome
    hideMember?: boolean;
};

function ContributionCard({ contribution: c, hideMember }: Props) {
    return (
        <Pressable
            onPress={() => router.push(`/contributions/${c.id}`)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${formatMoney(c.amount)}, ${c.category_name}, ${formatDate(c.contribution_date)}`}
        >
            <View style={styles.icon}>
                <Ionicons name="wallet-outline" size={22} color={Colors.goldDark} />
            </View>

            <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.title} numberOfLines={1}>
                    {hideMember ? c.category_name : c.member_name}
                </Text>
                <View style={styles.meta}>
                    {!hideMember && (
                        <>
                            <Text style={styles.metaText} numberOfLines={1}>{c.category_name}</Text>
                            <Text style={styles.dot}>·</Text>
                        </>
                    )}
                    <Text style={styles.metaText}>{formatDate(c.contribution_date)}</Text>
                    <Text style={styles.dot}>·</Text>
                    <Text style={styles.metaText}>{PAYMENT_META[c.payment_method]?.label ?? c.payment_method}</Text>
                </View>
                <Text style={styles.receipt}>{c.receipt_number}</Text>
            </View>

            <Text style={styles.amount} numberOfLines={1}>
                {formatMoney(c.amount, false)}
                <Text style={styles.mt}> MT</Text>
            </Text>
        </Pressable>
    );
}

export default memo(ContributionCard);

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
    icon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(201,162,74,0.16)" },
    title: { fontSize: 15, fontWeight: "700", color: Colors.ink },
    meta: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 3, flexWrap: "wrap" },
    metaText: { fontSize: 13, color: Colors.muted },
    dot: { color: "#B5A898" },
    receipt: { fontSize: 12, fontWeight: "700", color: Colors.goldDark, marginTop: 3, letterSpacing: 0.4 },
    amount: { fontSize: 17, fontWeight: "800", color: "#2F6B4F", maxWidth: 140 },
    mt: { fontSize: 12, fontWeight: "700", color: "#2F6B4F" },
});