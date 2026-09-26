import { memo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import type { FinancialGoal } from "../../services/finance";
import { formatDate, formatMoney } from "../../utils/format";
import Colors from "../../theme/colors";

export const goalPercent = (g: Pick<FinancialGoal, "current_amount" | "target_amount">) => {
    const t = Number(g.target_amount);
    return t > 0 ? Math.min(100, Math.max(0, (Number(g.current_amount) / t) * 100)) : 0;
};

function GoalProgressCard({ goal: g }: { goal: FinancialGoal }) {
    const pct = goalPercent(g);
    const done = pct >= 100;
    const missing = Math.max(0, Number(g.target_amount) - Number(g.current_amount));
    const late = g.deadline && !done && new Date(g.deadline) < new Date();

    return (
        <Pressable
            onPress={() => router.push(`/finance/goals/${g.id}`)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed, !g.active && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel={`${g.title}, ${Math.round(pct)} por cento`}
        >
            <View style={styles.top}>
                <Text style={styles.title} numberOfLines={2}>{g.title}</Text>
                <Text style={[styles.pct, done && { color: "#2F6B4F" }]}>{Math.round(pct)}%</Text>
            </View>

            <View style={styles.bar}>
                <View style={[styles.fill, { width: `${pct}%` }, done && { backgroundColor: "#2F6B4F" }]} />
            </View>

            <Text style={styles.amounts}>
                <Text style={styles.strong}>{formatMoney(g.current_amount)}</Text> de {formatMoney(g.target_amount)}
            </Text>

            <View style={styles.pills}>
                {done ? (
                    <Pill icon="checkmark-circle" text="Meta alcançada" color="#2F6B4F" />
                ) : (
                    <Pill icon="hourglass-outline" text={`Faltam ${formatMoney(missing)}`} color={Colors.goldDark} />
                )}
                {g.deadline ? (
                    <Pill icon="calendar-outline" text={`${late ? "Terminou" : "Até"} ${formatDate(g.deadline)}`} color={late ? Colors.error : Colors.muted} />
                ) : null}
                {!g.active ? <Pill icon="pause-circle-outline" text="Inativa" color={Colors.muted} /> : null}
            </View>
        </Pressable>
    );
}

function Pill({ icon, text, color }: { icon: any; text: string; color: string }) {
    return (
        <View style={styles.pill}>
            <Ionicons name={icon} size={13} color={color} />
            <Text style={[styles.pillText, { color }]}>{text}</Text>
        </View>
    );
}

export default memo(GoalProgressCard);

const styles = StyleSheet.create({
    card: { flex: 1, padding: 16, marginBottom: 12, borderRadius: 18, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line, gap: 8 },
    pressed: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    top: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
    title: { flex: 1, fontSize: 16, fontWeight: "700", color: Colors.ink },
    pct: { fontSize: 20, fontWeight: "800", color: Colors.goldDark },
    bar: { height: 10, borderRadius: 6, backgroundColor: "#F1ECE4", overflow: "hidden" },
    fill: { height: "100%", borderRadius: 6, backgroundColor: Colors.gold },
    amounts: { fontSize: 13, color: Colors.muted },
    strong: { fontWeight: "800", color: Colors.ink },
    pills: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    pill: { flexDirection: "row", alignItems: "center", gap: 4 },
    pillText: { fontSize: 12, fontWeight: "700" },
});