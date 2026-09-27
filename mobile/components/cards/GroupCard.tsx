import { memo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import type { Group } from "../../services/groups";
import Colors from "../../theme/colors";

// Cor estável por grupo, a partir do nome
const PALETTE = ["#4A0E1C", "#3F5FA8", "#A8832F", "#5B3A6E", "#2F6B4F", "#8E2B4A"];
const colorFor = (name: string) =>
    PALETTE[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % PALETTE.length];

function GroupCard({ group: g }: { group: Group }) {
    const color = colorFor(g.name);
    const leaders = g.leaders.map((l) => l.name.split(" ")[0]).join(", ");

    return (
        <Pressable
            onPress={() => router.push(`/groups/${g.id}`)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed, !g.active && { opacity: 0.65 }]}
            accessibilityRole="button"
            accessibilityLabel={`${g.name}, ${g.member_count} membros`}
        >
            <View style={[styles.icon, { backgroundColor: color }]}>
                <Text style={styles.initial}>{g.name.charAt(0).toUpperCase()}</Text>
            </View>

            <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.name} numberOfLines={1}>
                    {g.name}
                </Text>

                {g.meeting_info ? (
                    <View style={styles.meta}>
                        <Ionicons name="time-outline" size={13} color={Colors.muted} />
                        <Text style={styles.metaText} numberOfLines={1}>{g.meeting_info}</Text>
                    </View>
                ) : null}

                <View style={styles.meta}>
                    <Ionicons name="star-outline" size={13} color={Colors.muted} />
                    <Text style={styles.metaText} numberOfLines={1}>
                        {leaders ? `Líder: ${leaders}` : "Sem líder"}
                    </Text>
                </View>

                <View style={styles.pills}>
                    {!g.active && (
                        <View style={[styles.pill, { backgroundColor: "#F1ECE4" }]}>
                            <Text style={[styles.pillText, { color: Colors.muted }]}>Inativo</Text>
                        </View>
                    )}
                    {g.my_membership && (
                        <View style={[styles.pill, { backgroundColor: "rgba(201,162,74,0.18)" }]}>
                            <Ionicons name={g.my_membership.leadership ? "star" : "checkmark"} size={12} color={Colors.goldDark} />
                            <Text style={[styles.pillText, { color: Colors.goldDark }]}>
                                {g.my_membership.leadership ? "É líder" : "Participa"}
                            </Text>
                        </View>
                    )}
                    <View style={styles.count}>
                        <Ionicons name="people-outline" size={13} color={Colors.muted} />
                        <Text style={styles.metaText}>{g.member_count}</Text>
                    </View>
                </View>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#B5A898" />
        </Pressable>
    );
}

export default memo(GroupCard);

const styles = StyleSheet.create({
    card: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 14,
        marginBottom: 12,
        borderRadius: 18,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    pressed: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    icon: {
        width: 50,
        height: 50,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "rgba(201,162,74,0.6)",
    },
    initial: { color: Colors.ivory, fontSize: 22, fontWeight: "800" },
    name: { fontSize: 16, fontWeight: "700", color: Colors.ink },
    meta: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
    metaText: { fontSize: 13, color: Colors.muted, flexShrink: 1 },
    pills: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: 8 },
    pill: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    pillText: { fontSize: 12, fontWeight: "700" },
    count: { flexDirection: "row", alignItems: "center", gap: 3, marginLeft: "auto" },
});