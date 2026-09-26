import { useCallback, useMemo, useState } from "react";
import { View, Text, FlatList, Pressable, RefreshControl, ActivityIndicator, StyleSheet } from "react-native";
import { Stack, router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHero, { HeroStats } from "../../../components/layout/ScreenHero";
import GoalProgressCard, { goalPercent } from "../../../components/finance/GoalProgressCard";
import { getGoals, type FinancialGoal } from "../../../services/finance";
import { useCurrentUser } from "../../../hooks/useCurrentUser";
import { canSeeFinance } from "../../../utils/permissions";
import { formatMoney } from "../../../utils/format";
import Colors from "../../../theme/colors";

export default function GoalsScreen() {
    const insets = useSafeAreaInsets();
    const { user } = useCurrentUser();
    const finance = canSeeFinance(user?.role);

    const [goals, setGoals] = useState<FinancialGoal[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setGoals(await getGoals());
            setError(null);
        } catch {
            setError("Não foi possível carregar as metas.");
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    // Ativas primeiro, depois as mais perto de acabar
    const sorted = useMemo(
        () => [...goals].sort((a, b) => Number(b.active) - Number(a.active) || goalPercent(b) - goalPercent(a)),
        [goals]
    );
    const active = goals.filter((g) => g.active);
    const raised = active.reduce((s, g) => s + Number(g.current_amount), 0);
    const target = active.reduce((s, g) => s + Number(g.target_amount), 0);

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero title="Metas" kicker="Objetivos da comunidade" back showBell={false}>
                {finance && !loading && active.length > 0 ? (
                    <HeroStats
                        items={[
                            { value: active.length, label: active.length === 1 ? "meta ativa" : "metas ativas" },
                            { value: `${target ? Math.round((raised / target) * 100) : 0}%`, label: "do total juntado" },
                        ]}
                    />
                ) : null}
            </ScreenHero>

            {!finance && !loading ? (
                <View style={styles.center}>
                    <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                    <Text style={styles.muted}>Esta área é reservada à tesouraria.</Text>
                </View>
            ) : (
                <FlatList
                    data={loading ? [] : sorted}
                    keyExtractor={(g) => String(g.id)}
                    renderItem={({ item }) => <GoalProgressCard goal={item} />}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={Colors.gold} colors={[Colors.wine]} />}
                    contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 110 }]}
                    ListHeaderComponent={
                        active.length > 0 ? (
                            <Text style={styles.summary}>
                                {formatMoney(raised)} juntados de {formatMoney(target)} nas metas ativas
                            </Text>
                        ) : error ? <Text style={[styles.summary, { color: Colors.error }]}>{error}</Text> : null
                    }
                    ListEmptyComponent={
                        loading ? <ActivityIndicator style={{ marginTop: 40 }} size="large" color={Colors.wine} /> : (
                            <View style={styles.center}>
                                <Ionicons name="flag-outline" size={36} color={Colors.goldDark} />
                                <Text style={styles.emptyTitle}>Ainda não há metas</Text>
                                <Text style={styles.muted}>Crie uma meta para a comunidade juntar, como o novo sistema de som.</Text>
                            </View>
                        )
                    }
                />
            )}

            {finance && (
                <Pressable style={[styles.fab, { bottom: insets.bottom + 20 }]} onPress={() => router.push("/finance/goals/create")} accessibilityRole="button">
                    <Ionicons name="add" size={22} color={Colors.ivory} />
                    <Text style={styles.fabText}>Nova meta</Text>
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    content: { width: "100%", maxWidth: 820, alignSelf: "center", paddingHorizontal: 20, paddingTop: 16, flexGrow: 1 },
    center: { alignItems: "center", justifyContent: "center", padding: 32, gap: 10, flex: 1 },
    muted: { fontSize: 14, color: Colors.muted, textAlign: "center", maxWidth: 300 },
    emptyTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink },
    summary: { fontSize: 13, color: Colors.muted, marginBottom: 12, marginLeft: 4 },
    fab: { position: "absolute", right: 20, flexDirection: "row", alignItems: "center", gap: 8, height: 54, paddingHorizontal: 20, borderRadius: 27, backgroundColor: Colors.wine, borderWidth: 2, borderColor: Colors.gold, elevation: 6 },
    fabText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
});