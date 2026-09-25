import { memo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import { SACRAMENT_META, type Sacrament } from "../../services/sacraments";
import { formatDate } from "../../utils/format";
import Colors from "../../theme/colors";

type Props = {
    sacrament: Sacrament;
    // Na ficha do membro não é preciso repetir o nome
    hideMember?: boolean;
};

function SacramentCard({ sacrament: s, hideMember }: Props) {
    const meta = SACRAMENT_META[s.sacrament_type];
    const registry = [s.book && `L. ${s.book}`, s.page && `F. ${s.page}`, s.number && `N.º ${s.number}`]
        .filter(Boolean)
        .join(" · ");

    return (
        <Pressable
            onPress={() => router.push(`/sacraments/${s.id}`)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${meta.label} de ${s.member_name}, ${formatDate(s.date)}`}
        >
            <View style={[styles.icon, { backgroundColor: meta.color }]}>
                <MaterialCommunityIcons name={meta.icon as any} size={22} color="#FFFFFF" />
            </View>

            <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.type, { color: meta.color }]}>{meta.label}</Text>
                {!hideMember && (
                    <Text style={styles.name} numberOfLines={1}>
                        {s.member_name}
                    </Text>
                )}
                <View style={styles.meta}>
                    <Ionicons name="calendar-outline" size={13} color={Colors.muted} />
                    <Text style={styles.metaText}>{formatDate(s.date)}</Text>
                    <Text style={styles.dot}>·</Text>
                    <Text style={styles.metaText} numberOfLines={1}>
                        {s.celebrant}
                    </Text>
                </View>
                {registry ? <Text style={styles.registry}>{registry}</Text> : null}
            </View>

            <Ionicons name="chevron-forward" size={20} color="#B5A898" />
        </Pressable>
    );
}

export default memo(SacramentCard);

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
    icon: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
    type: { fontSize: 12, fontWeight: "800", letterSpacing: 0.4, textTransform: "uppercase" },
    name: { fontSize: 16, fontWeight: "700", color: Colors.ink, marginTop: 2 },
    meta: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
    metaText: { fontSize: 13, color: Colors.muted, flexShrink: 1 },
    dot: { color: "#B5A898" },
    registry: { fontSize: 12, color: Colors.goldDark, fontWeight: "700", marginTop: 4 },
});
