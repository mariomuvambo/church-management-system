import { memo } from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { STATUS_META, type ParishEvent } from "../../services/events";
import { MONTHS_SHORT, formatEventRange } from "../../utils/dates";
import Colors from "../../theme/colors";

function EventCard({ event: e }: { event: ParishEvent }) {
    const start = new Date(e.start_date);
    const status = STATUS_META[e.status];
    const cancelled = e.status === "CANCELLED";

    return (
        <Pressable
            onPress={() => router.push(`/events/${e.id}`)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed, cancelled && { opacity: 0.7 }]}
            accessibilityRole="button"
            accessibilityLabel={`${e.title}, ${formatEventRange(e.start_date, e.end_date)}, ${e.location}`}
        >
            {/* Cartaz do evento, se houver (miniatura leve, 640×360) */}
            {e.image_thumb ? (
                <Image
                    source={{ uri: e.image_thumb }}
                    style={[styles.image, cancelled && { opacity: 0.6 }]}
                    resizeMode="cover"
                    accessibilityIgnoresInvertColors
                />
            ) : null}

            <View style={styles.row}>
            {/* Bloco da data, como num calendário */}
            <View style={[styles.dateBlock, cancelled && { backgroundColor: "#F1ECE4" }]}>
                <Text style={[styles.month, cancelled && { color: Colors.muted }]}>{MONTHS_SHORT[start.getMonth()]}</Text>
                <Text style={[styles.day, cancelled && { color: Colors.muted }]}>{start.getDate()}</Text>
            </View>

            <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.title, cancelled && styles.strike]} numberOfLines={2}>
                    {e.title}
                </Text>
                <View style={styles.meta}>
                    <Ionicons name="time-outline" size={13} color={Colors.muted} />
                    <Text style={styles.metaText} numberOfLines={1}>{formatEventRange(e.start_date, e.end_date)}</Text>
                </View>
                <View style={styles.meta}>
                    <Ionicons name="location-outline" size={13} color={Colors.muted} />
                    <Text style={styles.metaText} numberOfLines={1}>{e.location}</Text>
                </View>

                <View style={styles.pills}>
                    {e.status !== "PLANNED" && (
                        <View style={[styles.pill, { backgroundColor: status.bg }]}>
                            <Text style={[styles.pillText, { color: status.color }]}>{status.label}</Text>
                        </View>
                    )}
                    {e.my_participation && (
                        <View style={[styles.pill, { backgroundColor: "rgba(201,162,74,0.18)" }]}>
                            <Ionicons name="checkmark" size={12} color={Colors.goldDark} />
                            <Text style={[styles.pillText, { color: Colors.goldDark }]}>
                                {e.my_participation.attended ? "Esteve presente" : "Inscrito"}
                            </Text>
                        </View>
                    )}
                    <View style={styles.count}>
                        <Ionicons name="people-outline" size={13} color={Colors.muted} />
                        <Text style={styles.metaText}>{e.participant_count}</Text>
                    </View>
                </View>
            </View>
            </View>
        </Pressable>
    );
}

export default memo(EventCard);

const styles = StyleSheet.create({
    card: {
        flex: 1,
        overflow: "hidden",
        marginBottom: 12,
        borderRadius: 18,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    pressed: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    image: { width: "100%", aspectRatio: 16 / 9, backgroundColor: "#F1ECE4" },
    row: { flexDirection: "row", gap: 14, padding: 14 },
    dateBlock: {
        width: 56,
        paddingVertical: 8,
        borderRadius: 14,
        alignItems: "center",
        backgroundColor: Colors.wine,
        alignSelf: "flex-start",
    },
    month: { color: Colors.gold, fontSize: 12, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.6 },
    day: { color: Colors.ivory, fontSize: 24, fontWeight: "800", marginTop: -2 },
    title: { fontSize: 16, fontWeight: "700", color: Colors.ink },
    strike: { textDecorationLine: "line-through" },
    meta: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
    metaText: { fontSize: 13, color: Colors.muted, flexShrink: 1 },
    pills: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: 8 },
    pill: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    pillText: { fontSize: 12, fontWeight: "700" },
    count: { flexDirection: "row", alignItems: "center", gap: 3, marginLeft: "auto" },
});