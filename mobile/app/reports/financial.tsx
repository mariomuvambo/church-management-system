import { useCallback, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    RefreshControl,
    Alert,
    StyleSheet,
} from "react-native";
import { Stack, router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHero from "../../components/layout/ScreenHero";
import MonthNavigator, { MONTHS_PT } from "../../components/finance/MonthNavigator";
import IncomeExpenseBars from "../../components/reports/IncomeExpenseBars";
import GoalProgressCard from "../../components/finance/GoalProgressCard";
import { getFinanceDashboard, getGoals, type FinanceDashboard, type FinancialGoal } from "../../services/finance";
import { exportFinancialReportPdf } from "../../services/pdfReport";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canSeeFinance } from "../../utils/permissions";
import { formatDate, formatMoney } from "../../utils/format";
import Colors from "../../theme/colors";

export default function FinancialReportScreen() {
    const insets = useSafeAreaInsets();
    const { user, loading: userLoading } = useCurrentUser();
    const finance = canSeeFinance(user?.role);

    const now = new Date();
    const [month, setMonth] = useState(now.getMonth() + 1);
    const [year, setYear] = useState(now.getFullYear());

    const [dash, setDash] = useState<FinanceDashboard | null>(null);
    const [goals, setGoals] = useState<FinancialGoal[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [exporting, setExporting] = useState(false);

    const load = useCallback(async () => {
        if (!finance) return setLoading(false);
        // Pedidos independentes: se as metas falharem, o resumo aparece na mesma
        const [d, g] = await Promise.allSettled([getFinanceDashboard(month, year), getGoals()]);
        setDash(d.status === "fulfilled" ? d.value : null);
        if (g.status === "fulfilled") setGoals(g.value.filter((x) => x.active));
        setError(d.status === "rejected" ? "Não foi possível carregar o relatório deste mês." : null);
        setLoading(false);
    }, [finance, month, year]);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const exportPdf = async () => {
        if (!dash) return;
        setExporting(true);
        try {
            await exportFinancialReportPdf({
                dashboard: dash,
                goals,
                generatedBy: user ? `${user.first_name} ${user.last_name}`.trim() || user.email : "",
            });
        } catch {
            Alert.alert("Não foi possível exportar", "Tente de novo daqui a pouco.");
        } finally {
            setExporting(false);
        }
    };

    const s = dash?.summary;
    const income = Number(s?.income ?? 0);
    const expenses = Number(s?.expenses ?? 0);
    const balance = Number(s?.balance ?? 0);

    // Comparação com o mês anterior (o penúltimo ponto da evolução)
    const evo = dash?.monthly_evolution ?? [];
    const prev = evo.length >= 2 ? evo[evo.length - 2] : null;
    const prevBalance = prev ? Number(prev.income) - Number(prev.expenses) : null;

    if (!userLoading && !finance) {
        return (
            <View style={styles.screen}>
                <Stack.Screen options={{ headerShown: false }} />
                <ScreenHero title="Relatório financeiro" back showBell={false} />
                <View style={styles.center}>
                    <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                    <Text style={styles.muted}>Os relatórios financeiros são reservados à tesouraria.</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero title="Relatório financeiro" subtitle="Prestação de contas do mês" back showBell={false} />

            <ScrollView
                contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 32 }]}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={Colors.gold} colors={[Colors.wine]} />}
            >
                <MonthNavigator
                    month={month}
                    year={year}
                    onChange={(m, y) => { setLoading(true); setMonth(m); setYear(y); }}
                />

                {loading ? (
                    <ActivityIndicator style={{ marginTop: 40 }} size="large" color={Colors.wine} />
                ) : error ? (
                    <View style={styles.errorBox}>
                        <Ionicons name="cloud-offline-outline" size={18} color={Colors.error} />
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : dash ? (
                    <>
                        {/* ---------- Resumo ---------- */}
                        <View style={styles.summary}>
                            <SumBox label="Receitas" value={income} color="#2F6B4F" icon="arrow-down" />
                            <SumBox label="Despesas" value={expenses} color={Colors.error} icon="arrow-up" />
                        </View>
                        <View style={[styles.balanceCard, balance < 0 && styles.balanceNeg]}>
                            <Text style={styles.balanceLabel}>Saldo de {MONTHS_PT[month - 1].toLowerCase()}</Text>
                            <Text style={[styles.balanceValue, { color: balance < 0 ? Colors.error : "#2F6B4F" }]} adjustsFontSizeToFit numberOfLines={1}>
                                {formatMoney(balance)}
                            </Text>
                            {prevBalance !== null ? (
                                <Text style={styles.compare}>
                                    Mês anterior: {formatMoney(prevBalance)}
                                </Text>
                            ) : null}
                        </View>

                        {/* ---------- Evolução ---------- */}
                        <Section title="Últimos 6 meses">
                            <IncomeExpenseBars rows={evo} />
                        </Section>

                        {/* ---------- Categorias ---------- */}
                        <Section title="Despesas por categoria">
                            {dash.categories.length === 0 ? (
                                <Text style={styles.empty}>Sem despesas neste mês.</Text>
                            ) : (
                                dash.categories.map((c) => (
                                    <View key={c.id} style={{ gap: 6 }}>
                                        <View style={styles.catTop}>
                                            <Text style={styles.catName}>{c.name}</Text>
                                            <Text style={styles.catValue}>{formatMoney(c.amount)} · {Math.round(c.percentage)}%</Text>
                                        </View>
                                        <View style={styles.bar}>
                                            <View style={[styles.barFill, { width: `${Math.min(100, c.percentage)}%` }]} />
                                        </View>
                                    </View>
                                ))
                            )}
                        </Section>

                        {/* ---------- Últimas despesas ---------- */}
                        <Section title="Últimas despesas do mês">
                            {(dash.latest_expenses as any[]).length === 0 ? (
                                <Text style={styles.empty}>Sem despesas neste mês.</Text>
                            ) : (
                                (dash.latest_expenses as any[]).map((e, i, arr) => (
                                    <Pressable
                                        key={e.id}
                                        onPress={() => router.push(`/finance/${e.id}`)}
                                        style={[styles.row, i === arr.length - 1 && { borderBottomWidth: 0 }]}
                                    >
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.rowTitle} numberOfLines={1}>{e.description}</Text>
                                            <Text style={styles.rowSub}>{e.category?.name} · {formatDate(e.date)}</Text>
                                        </View>
                                        <Text style={styles.rowAmount}>−{formatMoney(e.amount)}</Text>
                                    </Pressable>
                                ))
                            )}
                        </Section>

                        {/* ---------- Metas ---------- */}
                        <View style={styles.sectionRow}>
                            <Text style={styles.section}>Metas ativas</Text>
                            <Pressable onPress={() => router.push("/finance/goals")} hitSlop={8}>
                                <Text style={styles.link}>Ver todas</Text>
                            </Pressable>
                        </View>
                        {goals.length === 0 ? (
                            <View style={styles.card}>
                                <Text style={styles.empty}>Nenhuma meta ativa.</Text>
                            </View>
                        ) : (
                            goals.map((g) => <GoalProgressCard key={g.id} goal={g} />)
                        )}

                        {/* ---------- Exportar ---------- */}
                        <Pressable
                            onPress={exportPdf}
                            disabled={exporting}
                            style={({ pressed }) => [styles.exportBtn, pressed && { opacity: 0.9 }, exporting && { opacity: 0.8 }]}
                            accessibilityRole="button"
                        >
                            {exporting ? (
                                <ActivityIndicator color={Colors.ivory} />
                            ) : (
                                <>
                                    <Ionicons name="document-text-outline" size={20} color={Colors.ivory} />
                                    <Text style={styles.exportText}>Exportar PDF do mês</Text>
                                </>
                            )}
                        </Pressable>
                        <Text style={styles.note}>O PDF pode ser partilhado por WhatsApp ou email, ou impresso para o conselho paroquial.</Text>
                    </>
                ) : null}
            </ScrollView>
        </View>
    );
}

function SumBox({ label, value, color, icon }: { label: string; value: number; color: string; icon: any }) {
    return (
        <View style={styles.sumBox}>
            <View style={[styles.sumIcon, { backgroundColor: `${color}1A` }]}>
                <Ionicons name={icon} size={16} color={color} />
            </View>
            <Text style={styles.sumLabel}>{label}</Text>
            <Text style={[styles.sumValue, { color }]} adjustsFontSizeToFit numberOfLines={1}>{formatMoney(value)}</Text>
        </View>
    );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <>
            <Text style={styles.section}>{title}</Text>
            <View style={styles.card}>{children}</View>
        </>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
    muted: { fontSize: 14, color: Colors.muted, textAlign: "center", maxWidth: 300 },
    body: { width: "100%", maxWidth: 820, alignSelf: "center", paddingHorizontal: 20, paddingTop: 20 },

    summary: { flexDirection: "row", gap: 12, marginTop: 16 },
    sumBox: { flex: 1, padding: 14, borderRadius: 18, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line, gap: 4 },
    sumIcon: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
    sumLabel: { fontSize: 13, color: Colors.muted, marginTop: 4 },
    sumValue: { fontSize: 18, fontWeight: "800" },

    balanceCard: {
        marginTop: 12,
        padding: 18,
        borderRadius: 18,
        alignItems: "center",
        backgroundColor: "rgba(47,107,79,0.08)",
        borderWidth: 1.5,
        borderColor: "rgba(47,107,79,0.3)",
    },
    balanceNeg: { backgroundColor: "rgba(179,38,30,0.06)", borderColor: "rgba(179,38,30,0.3)" },
    balanceLabel: { fontSize: 13, color: Colors.muted },
    balanceValue: { fontSize: 32, fontWeight: "800", marginTop: 2 },
    compare: { fontSize: 13, color: Colors.muted, marginTop: 4 },

    section: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginTop: 22, marginBottom: 8, marginLeft: 4 },
    sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
    link: { fontSize: 14, fontWeight: "700", color: Colors.goldDark },
    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 16, gap: 12, marginBottom: 4 },
    empty: { fontSize: 14, color: Colors.muted, textAlign: "center", paddingVertical: 6 },

    catTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
    catName: { fontSize: 14, fontWeight: "600", color: Colors.ink, flexShrink: 1 },
    catValue: { fontSize: 13, fontWeight: "700", color: Colors.ink },
    bar: { height: 8, borderRadius: 6, backgroundColor: "#F1ECE4", overflow: "hidden" },
    barFill: { height: "100%", borderRadius: 6, backgroundColor: Colors.error, opacity: 0.75 },

    row: { flexDirection: "row", alignItems: "center", gap: 10, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: "#F1ECE4" },
    rowTitle: { fontSize: 15, fontWeight: "600", color: Colors.ink },
    rowSub: { fontSize: 12, color: Colors.muted, marginTop: 2 },
    rowAmount: { fontSize: 14, fontWeight: "800", color: Colors.error },

    errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginTop: 16, borderRadius: 12, backgroundColor: "#FBEAEA" },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },

    exportBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 56,
        marginTop: 24,
        borderRadius: 16,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
    },
    exportText: { color: Colors.ivory, fontSize: 16, fontWeight: "700" },
    note: { fontSize: 12, color: Colors.muted, textAlign: "center", marginTop: 10, lineHeight: 17 },
});