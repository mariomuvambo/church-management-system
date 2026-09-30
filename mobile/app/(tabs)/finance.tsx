import { useCallback, useMemo, useState } from "react";
import {
    View,
    Text,
    FlatList,
    Pressable,
    RefreshControl,
    ActivityIndicator,
    StyleSheet,
    useWindowDimensions,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHero, { FLOAT_OVERLAP, HeroStats } from "../../components/layout/ScreenHero";
import ExpenseCard from "../../components/finance/ExpenseCard";
import { getExpenses, getFinanceDashboard, type Expense, type FinanceDashboard } from "../../services/finance";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canSeeFinance } from "../../utils/permissions";
import { formatMoney } from "../../utils/format";
import Colors from "../../theme/colors";

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

// "125 mil" no cabeçalho, para os números caberem no telemóvel
const compact = (value: unknown) => {
    const n = Number(value ?? 0);
    const abs = Math.abs(n);
    const sign = n < 0 ? "−" : "";
    if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1).replace(".", ",")} M`;
    if (abs >= 10_000) return `${sign}${Math.round(abs / 1000)} mil`;
    return `${sign}${formatMoney(abs, false).replace(/,00$/, "")}`;
};

export default function FinanceScreen() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const columns = width >= 768 ? 2 : 1;

    const { user, loading: userLoading } = useCurrentUser();
    const finance = canSeeFinance(user?.role);

    const now = new Date();
    const [month, setMonth] = useState(now.getMonth() + 1);
    const [year, setYear] = useState(now.getFullYear());
    const isCurrent = month === now.getMonth() + 1 && year === now.getFullYear();

    const [dash, setDash] = useState<FinanceDashboard | null>(null);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        if (!finance) return setLoading(false);
        // Os dois pedidos são independentes: se o resumo falhar, as despesas aparecem na mesma
        const [d, list] = await Promise.allSettled([getFinanceDashboard(month, year), getExpenses()]);

        if (list.status === "fulfilled") setExpenses(list.value);
        setDash(d.status === "fulfilled" ? d.value : null);

        if (list.status === "rejected" && d.status === "rejected") {
            setError("Não foi possível carregar as finanças. Puxe para baixo para tentar de novo.");
        } else if (list.status === "rejected") {
            setError("Não foi possível carregar a lista de despesas.");
        } else if (d.status === "rejected") {
            setError("O resumo do mês não carregou, mas as despesas estão abaixo.");
        } else {
            setError(null);
        }
        setLoading(false);
    }, [finance, month, year]);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const move = (delta: number) => {
        let m = month + delta;
        let y = year;
        if (m < 1) { m = 12; y -= 1; }
        if (m > 12) { m = 1; y += 1; }
        setLoading(true);
        setMonth(m);
        setYear(y);
    };

    // Despesas do mês escolhido, das mais recentes para as mais antigas
    const monthExpenses = useMemo(
        () =>
            expenses
                .filter((e) => {
                    const [y, m] = e.expense_date.split("-").map(Number);
                    return y === year && m === month;
                })
                .sort((a, b) => b.expense_date.localeCompare(a.expense_date) || b.id - a.id),
        [expenses, month, year]
    );

    const s = dash?.summary;
    const balance = Number(s?.balance ?? 0);

    // ---------- Sem acesso ----------
    if (!userLoading && !finance) {
        return (
            <View style={styles.screen}>
                <ScreenHero title="Finanças" kicker="Tesouraria da paróquia" />
                <View style={styles.center}>
                    <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                    <Text style={styles.blockedTitle}>Área da tesouraria</Text>
                    <Text style={styles.muted}>Só o tesoureiro, o padre e os administradores veem as finanças da paróquia.</Text>
                </View>
            </View>
        );
    }

    const header = (
        <View>
            <ScreenHero title="Finanças" kicker="Tesouraria da paróquia" variant="floating">
                {s ? (
                    <HeroStats
                        items={[
                            { value: compact(s.income), label: "MT receitas" },
                            { value: compact(s.expenses), label: "MT despesas" },
                            { value: compact(s.balance), label: "MT saldo" },
                        ]}
                    />
                ) : null}
            </ScreenHero>

            <View style={styles.controls}>
                {/* ---------- Mês ---------- */}
                <View style={styles.monthNav}>
                    <Pressable onPress={() => move(-1)} hitSlop={10} style={styles.navBtn} accessibilityLabel="Mês anterior">
                        <Ionicons name="chevron-back" size={22} color={Colors.wine} />
                    </Pressable>
                    <View style={{ flex: 1, alignItems: "center" }}>
                        <Text style={styles.monthLabel}>{MONTHS[month - 1]} {year}</Text>
                        {s ? (
                            <Text style={[styles.balance, { color: balance < 0 ? Colors.error : "#2F6B4F" }]}>
                                Saldo do mês {formatMoney(balance)}
                            </Text>
                        ) : null}
                    </View>
                    <Pressable
                        onPress={() => move(1)}
                        disabled={isCurrent}
                        hitSlop={10}
                        style={[styles.navBtn, isCurrent && { opacity: 0.3 }]}
                        accessibilityLabel="Mês seguinte"
                    >
                        <Ionicons name="chevron-forward" size={22} color={Colors.wine} />
                    </Pressable>
                </View>

                {/* ---------- Atalhos ---------- */}
                <View style={styles.shortcuts}>
                    <Shortcut icon="flag-outline" label="Metas" onPress={() => router.push("/finance/goals")} />
                    <Shortcut icon="wallet-outline" label="Contribuições" onPress={() => router.push("/contributions")} />
                    <Shortcut icon="document-text-outline" label="Relatório" onPress={() => router.push("/reports/financial")} />
                    <Shortcut icon="pricetags-outline" label="Categorias" onPress={() => router.push("/finance/categories")} />
                </View>

                {/* ---------- Por categoria ---------- */}
                {dash && dash.categories.length > 0 && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Despesas por categoria</Text>
                        {dash.categories.map((c) => (
                            <View key={c.id} style={{ gap: 6 }}>
                                <View style={styles.catTop}>
                                    <Text style={styles.catName}>{c.name}</Text>
                                    <Text style={styles.catValue}>{formatMoney(c.amount)} · {Math.round(c.percentage)}%</Text>
                                </View>
                                <View style={styles.bar}>
                                    <View style={[styles.barFill, { width: `${Math.min(100, c.percentage)}%` }]} />
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                <Text style={styles.section}>
                    Despesas de {MONTHS[month - 1].toLowerCase()} · {monthExpenses.length}
                </Text>

                {error ? (
                    <View style={styles.errorBox}>
                        <Ionicons name="cloud-offline-outline" size={18} color={Colors.error} />
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : null}
            </View>
        </View>
    );

    return (
        <View style={styles.screen}>
            <FlatList
                key={`cols-${columns}`}
                data={loading ? [] : monthExpenses}
                numColumns={columns}
                keyExtractor={(e) => String(e.id)}
                columnWrapperStyle={columns > 1 ? styles.gridRow : undefined}
                renderItem={({ item }) => (
                    <View style={columns > 1 ? { flex: 1 } : styles.item}>
                        <ExpenseCard expense={item} />
                    </View>
                )}
                ListHeaderComponent={header}
                ListEmptyComponent={
                    <View style={styles.item}>
                        {loading ? (
                            <ActivityIndicator style={{ marginTop: 32 }} size="large" color={Colors.wine} />
                        ) : (
                            <Text style={[styles.muted, { paddingVertical: 24 }]}>Sem despesas registadas neste mês.</Text>
                        )}
                    </View>
                }
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={Colors.gold} colors={[Colors.wine]} />}
                contentContainerStyle={[styles.content, { paddingBottom: 110 }]}
            />

            <Pressable
                onPress={() => router.push("/finance/create")}
                style={({ pressed }) => [styles.fab, { bottom: 20 }, pressed && { transform: [{ scale: 0.96 }] }]}
                accessibilityRole="button"
                accessibilityLabel="Registar despesa"
            >
                <Ionicons name="add" size={22} color={Colors.ivory} />
                <Text style={styles.fabText}>Nova despesa</Text>
            </Pressable>
        </View>
    );
}

function Shortcut({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
    return (
        <Pressable onPress={onPress} style={({ pressed }) => [styles.shortcut, pressed && { borderColor: Colors.gold }]} accessibilityRole="button">
            <View style={styles.shortcutIcon}>
                <Ionicons name={icon} size={20} color={Colors.ivory} />
            </View>
            <Text style={styles.shortcutText}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    content: { flexGrow: 1 },
    item: { width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20 },
    gridRow: { gap: 12, width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20 },
    controls: { width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20, marginTop: FLOAT_OVERLAP },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 8 },
    blockedTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink, marginTop: 6 },
    muted: { fontSize: 14, color: Colors.muted, textAlign: "center", maxWidth: 320, alignSelf: "center" },

    monthNav: {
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
    navBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "#F7F1E6" },
    monthLabel: { fontSize: 17, fontWeight: "800", color: Colors.ink },
    balance: { fontSize: 13, fontWeight: "700", marginTop: 2 },

    shortcuts: { flexDirection: "row", gap: 8, marginTop: 14 },
    shortcut: { flex: 1, alignItems: "center", gap: 8, paddingVertical: 14, borderRadius: 16, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line },
    shortcutIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: Colors.wine, borderWidth: 2, borderColor: Colors.gold },
    shortcutText: { fontSize: 12, fontWeight: "700", color: Colors.ink, textAlign: "center" },

    card: { marginTop: 14, backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 16, gap: 12 },
    cardTitle: { fontSize: 14, fontWeight: "700", color: Colors.wine },
    catTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
    catName: { fontSize: 14, fontWeight: "600", color: Colors.ink, flexShrink: 1 },
    catValue: { fontSize: 13, fontWeight: "700", color: Colors.ink },
    bar: { height: 8, borderRadius: 6, backgroundColor: "#F1ECE4", overflow: "hidden" },
    barFill: { height: "100%", borderRadius: 6, backgroundColor: Colors.error, opacity: 0.75 },

    section: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginTop: 20, marginBottom: 10, marginLeft: 4 },
    errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginBottom: 12, borderRadius: 12, backgroundColor: "#FBEAEA" },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },

    fab: {
        position: "absolute",
        right: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        height: 54,
        paddingHorizontal: 20,
        borderRadius: 27,
        backgroundColor: Colors.wine,
        borderWidth: 2,
        borderColor: Colors.gold,
        elevation: 6,
        shadowColor: Colors.night,
        shadowOpacity: 0.25,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },
    fabText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
});