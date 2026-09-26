import { View, Text, StyleSheet } from "react-native";
import Colors from "../../theme/colors";

const SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const INCOME = "#2F6B4F";
const EXPENSE = "#B3261E";
const HEIGHT = 140;

type Row = { month: string; income: string | number; expenses: string | number };

/** Receitas e despesas lado a lado, mês a mês. Adapta-se à largura do ecrã. */
export default function IncomeExpenseBars({ rows }: { rows: Row[] }) {
    const max = Math.max(1, ...rows.flatMap((r) => [Number(r.income), Number(r.expenses)]));

    return (
        <View>
            <View style={styles.chart}>
                {rows.map((r) => {
                    const m = Number(r.month.split("-")[1]);
                    const inc = Number(r.income);
                    const exp = Number(r.expenses);
                    return (
                        <View key={r.month} style={styles.group} accessibilityLabel={`${SHORT[m - 1]}: receitas ${inc}, despesas ${exp}`}>
                            <View style={styles.bars}>
                                <View style={[styles.bar, { height: Math.max(2, (inc / max) * HEIGHT), backgroundColor: INCOME }]} />
                                <View style={[styles.bar, { height: Math.max(2, (exp / max) * HEIGHT), backgroundColor: EXPENSE }]} />
                            </View>
                            <Text style={styles.label}>{SHORT[m - 1]}</Text>
                        </View>
                    );
                })}
            </View>
            <View style={styles.legend}>
                <Legend color={INCOME} text="Receitas" />
                <Legend color={EXPENSE} text="Despesas" />
            </View>
        </View>
    );
}

function Legend({ color, text }: { color: string; text: string }) {
    return (
        <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text style={styles.legendText}>{text}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    chart: { flexDirection: "row", alignItems: "flex-end", height: HEIGHT + 24, gap: 6 },
    group: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
    bars: { flexDirection: "row", alignItems: "flex-end", gap: 3, height: HEIGHT },
    bar: { width: 10, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
    label: { fontSize: 11, fontWeight: "700", color: Colors.muted, marginTop: 6 },
    legend: { flexDirection: "row", justifyContent: "center", gap: 18, marginTop: 10 },
    legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    dot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { fontSize: 12, fontWeight: "600", color: Colors.muted },
});