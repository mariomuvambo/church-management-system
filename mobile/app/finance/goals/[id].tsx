import { useCallback, useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHero from "../../../components/layout/ScreenHero";
import { goalPercent } from "../../../components/finance/GoalProgressCard";
import { deleteGoal, getGoal, type FinancialGoal } from "../../../services/finance";
import { useCurrentUser } from "../../../hooks/useCurrentUser";
import { canDeleteFinance, canSeeFinance } from "../../../utils/permissions";
import { formatDate, formatMoney } from "../../../utils/format";
import Colors from "../../../theme/colors";

export default function GoalDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const goalId = Number(id);
    const insets = useSafeAreaInsets();
    const { user } = useCurrentUser();
    const finance = canSeeFinance(user?.role);
    const canDelete = canDeleteFinance(user?.role);

    const [g, setG] = useState<FinancialGoal | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        try {
            setG(await getGoal(goalId));
        } catch {
            setG(null);
        } finally {
            setLoading(false);
        }
    }, [goalId]);

    // Recarrega ao voltar de "Registar contributo" ou de "Editar"
    useFocusEffect(useCallback(() => { load(); }, [load]));

    const confirmDelete = () => {
        if (!g) return;
        Alert.alert(
            "Apagar meta?",
            `"${g.title}" e os ${g.contributions.length} contributos registados vão ser apagados. Se a meta só terminou, é melhor desativá-la em "Editar".`,
            [
                { text: "Voltar", style: "cancel" },
                {
                    text: "Apagar",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteGoal(g.id);
                            router.back();
                        } catch (err: any) {
                            Alert.alert("Não foi apagada", err?.response?.data?.detail ?? "Tente de novo.");
                        }
                    },
                },
            ]
        );
    };

    const pct = g ? goalPercent(g) : 0;
    const done = pct >= 100;
    const missing = g ? Math.max(0, Number(g.target_amount) - Number(g.current_amount)) : 0;
    const contributions = g ? [...g.contributions].sort((a, b) => b.id - a.id) : [];

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero
                title={g?.title ?? "Meta"}
                subtitle={g?.deadline ? `Prazo: ${formatDate(g.deadline)}` : g ? "Sem prazo definido" : undefined}
                back
                showBell={false}
                right={
                    finance && g ? (
                        <Pressable onPress={() => router.push(`/finance/goals/edit/${g.id}`)} hitSlop={8} accessibilityLabel="Editar meta">
                            <Ionicons name="create-outline" size={22} color={Colors.ivory} />
                        </Pressable>
                    ) : null
                }
            />

            {loading ? (
                <ActivityIndicator style={{ marginTop: 48 }} size="large" color={Colors.wine} />
            ) : !g || !finance ? (
                <View style={styles.center}>
                    <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                    <Text style={styles.muted}>{!finance ? "Esta área é reservada à tesouraria." : "Meta não encontrada."}</Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 32 }]}>
                    {/* ---------- Progresso ---------- */}
                    <View style={styles.card}>
                        <Text style={[styles.pct, done && { color: "#2F6B4F" }]}>{Math.round(pct)}%</Text>
                        <View style={styles.bar}>
                            <View style={[styles.fill, { width: `${pct}%` }, done && { backgroundColor: "#2F6B4F" }]} />
                        </View>
                        <View style={styles.numbers}>
                            <Num label="Juntado" value={formatMoney(g.current_amount)} color="#2F6B4F" />
                            <Num label="Objetivo" value={formatMoney(g.target_amount)} />
                            <Num label={done ? "Ultrapassado" : "Falta"} value={formatMoney(done ? Number(g.current_amount) - Number(g.target_amount) : missing)} color={done ? "#2F6B4F" : Colors.goldDark} />
                        </View>
                        {!g.active ? <Text style={styles.inactive}>Meta inativa · não aceita contributos</Text> : null}
                    </View>

                    {g.active && (
                        <Pressable style={styles.primaryBtn} onPress={() => router.push(`/finance/goals/${g.id}/contribute`)}>
                            <Ionicons name="add-circle-outline" size={20} color={Colors.ivory} />
                            <Text style={styles.primaryText}>Registar contributo</Text>
                        </Pressable>
                    )}

                    {/* ---------- Contributos ---------- */}
                    <Text style={styles.section}>Contributos · {contributions.length}</Text>
                    <View style={[styles.card, { paddingVertical: 4 }]}>
                        {contributions.length === 0 ? (
                            <Text style={[styles.muted, { paddingVertical: 14 }]}>Ainda não há contributos.</Text>
                        ) : (
                            contributions.map((c, i) => (
                                <View key={c.id} style={[styles.row, i === contributions.length - 1 && { borderBottomWidth: 0 }]}>
                                    <View style={styles.rowIcon}>
                                        <Ionicons name="heart-outline" size={16} color={Colors.goldDark} />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.rowName}>{c.contributor_name || "Anónimo"}</Text>
                                        <Text style={styles.rowDate}>{formatDate(c.contribution_date)}</Text>
                                    </View>
                                    <Text style={styles.rowAmount}>{formatMoney(c.amount)}</Text>
                                </View>
                            ))
                        )}
                    </View>

                    {canDelete && (
                        <Pressable style={styles.dangerBtn} onPress={confirmDelete}>
                            <Ionicons name="trash-outline" size={18} color={Colors.error} />
                            <Text style={styles.dangerText}>Apagar meta</Text>
                        </Pressable>
                    )}
                </ScrollView>
            )}
        </View>
    );
}

function Num({ label, value, color }: { label: string; value: string; color?: string }) {
    return (
        <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={styles.numLabel}>{label}</Text>
            <Text style={[styles.numValue, color ? { color } : null]} adjustsFontSizeToFit numberOfLines={1}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
    muted: { fontSize: 14, color: Colors.muted, textAlign: "center" },
    body: { width: "100%", maxWidth: 620, alignSelf: "center", paddingHorizontal: 20, paddingTop: 20 },
    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 18 },
    pct: { fontSize: 44, fontWeight: "800", color: Colors.goldDark, textAlign: "center" },
    bar: { height: 14, borderRadius: 8, backgroundColor: "#F1ECE4", overflow: "hidden", marginTop: 8 },
    fill: { height: "100%", borderRadius: 8, backgroundColor: Colors.gold },
    numbers: { flexDirection: "row", marginTop: 16 },
    numLabel: { fontSize: 12, color: Colors.muted },
    numValue: { fontSize: 15, fontWeight: "800", color: Colors.ink, marginTop: 2 },
    inactive: { textAlign: "center", fontSize: 13, color: Colors.muted, marginTop: 12 },
    section: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginTop: 22, marginBottom: 8, marginLeft: 4 },
    row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#F1ECE4" },
    rowIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(201,162,74,0.16)" },
    rowName: { fontSize: 15, fontWeight: "600", color: Colors.ink },
    rowDate: { fontSize: 12, color: Colors.muted },
    rowAmount: { fontSize: 15, fontWeight: "800", color: "#2F6B4F" },
    primaryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 54, marginTop: 14, borderRadius: 16, backgroundColor: Colors.wine, borderBottomWidth: 3, borderBottomColor: Colors.gold },
    primaryText: { color: Colors.ivory, fontWeight: "700", fontSize: 16 },
    dangerBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, marginTop: 24, borderRadius: 14, borderWidth: 1.5, borderColor: "#E8C4C1", backgroundColor: "#FDF5F4" },
    dangerText: { color: Colors.error, fontWeight: "700", fontSize: 15 },
});