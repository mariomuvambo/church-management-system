import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../../theme/colors";

export const MONTHS_PT = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

type Props = {
    month: number;
    year: number;
    onChange: (month: number, year: number) => void;
    subtitle?: string;
    subtitleColor?: string;
};

/** ‹ Setembro 2026 ›  — não deixa avançar para lá do mês atual. */
export default function MonthNavigator({ month, year, onChange, subtitle, subtitleColor }: Props) {
    const now = new Date();
    const isCurrent = month === now.getMonth() + 1 && year === now.getFullYear();

    const move = (delta: number) => {
        let m = month + delta;
        let y = year;
        if (m < 1) { m = 12; y -= 1; }
        if (m > 12) { m = 1; y += 1; }
        onChange(m, y);
    };

    return (
        <View style={styles.nav}>
            <Pressable onPress={() => move(-1)} hitSlop={10} style={styles.btn} accessibilityLabel="Mês anterior">
                <Ionicons name="chevron-back" size={22} color={Colors.wine} />
            </Pressable>
            <View style={{ flex: 1, alignItems: "center" }}>
                <Text style={styles.label}>{MONTHS_PT[month - 1]} {year}</Text>
                {subtitle ? <Text style={[styles.sub, subtitleColor ? { color: subtitleColor } : null]}>{subtitle}</Text> : null}
            </View>
            <Pressable
                onPress={() => move(1)}
                disabled={isCurrent}
                hitSlop={10}
                style={[styles.btn, isCurrent && { opacity: 0.3 }]}
                accessibilityLabel="Mês seguinte"
            >
                <Ionicons name="chevron-forward" size={22} color={Colors.wine} />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    nav: {
        flexDirection: "row",
        alignItems: "center",
        padding: 10,
        borderRadius: 16,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
        elevation: 4,
        shadowColor: Colors.night,
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },
    btn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "#F7F1E6" },
    label: { fontSize: 17, fontWeight: "800", color: Colors.ink },
    sub: { fontSize: 13, fontWeight: "700", marginTop: 2, color: Colors.muted },
});