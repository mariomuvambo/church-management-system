import { memo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import { CERTIFICATE_META, type Certificate } from "../../services/certificates";
import { formatDate } from "../../utils/format";
import Colors from "../../theme/colors";

function CertificateCard({ certificate: c, hideMember }: { certificate: Certificate; hideMember?: boolean }) {
    const meta = CERTIFICATE_META[c.certificate_type];
    return (
        <Pressable
            onPress={() => router.push(`/certificates/${c.id}`)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${meta.label} de ${c.member_name}, emitida em ${formatDate(c.issue_date)}`}
        >
            <View style={[styles.icon, { backgroundColor: meta.color }]}>
                <MaterialCommunityIcons name={meta.icon as any} size={22} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.type, { color: meta.color }]} numberOfLines={1}>{meta.label}</Text>
                {!hideMember && <Text style={styles.name} numberOfLines={1}>{c.member_name}</Text>}
                <Text style={styles.meta}>Emitida em {formatDate(c.issue_date)}</Text>
                <Text style={styles.code}>{c.verification_code}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#B5A898" />
        </Pressable>
    );
}

export default memo(CertificateCard);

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
    icon: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
    type: { fontSize: 12, fontWeight: "800", letterSpacing: 0.4, textTransform: "uppercase" },
    name: { fontSize: 16, fontWeight: "700", color: Colors.ink, marginTop: 2 },
    meta: { fontSize: 13, color: Colors.muted, marginTop: 3 },
    code: { fontSize: 12, fontWeight: "800", color: Colors.goldDark, letterSpacing: 1, marginTop: 3 },
});