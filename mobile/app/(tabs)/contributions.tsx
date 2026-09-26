import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    View,
    Text,
    TextInput,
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

import ContributionCard from "../../components/cards/ContributionCard";
import ScreenHero, { FLOAT_OVERLAP, HeroStats } from "../../components/layout/ScreenHero";
import {
    getContributions,
    getContributionStats,
    type Contribution,
    type ContributionStats,
} from "../../services/contributions";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canSeeFinance } from "../../utils/permissions";
import { formatMoney } from "../../utils/format";
import Colors from "../../theme/colors";

type Period = "month" | "year" | "all";

const PERIODS: { key: Period; label: string }[] = [
    { key: "month", label: "Este mês" },
    { key: "year", label: "Este ano" },
    { key: "all", label: "Tudo" },
];

// Números grandes no cabeçalho: "125 mil" em vez de "125 000,00 MT"
const compact = (value: unknown) => {
    const n = Number(value ?? 0);
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")} M`;
    if (n >= 10_000) return `${Math.round(n / 1000)} mil`;
    return formatMoney(n, false).replace(/,00$/, "");
};

export default function ContributionsScreen() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const columns = width >= 768 ? 2 : 1;

    const { user } = useCurrentUser();
    const finance = canSeeFinance(user?.role);

    const [period, setPeriod] = useState<Period>("month");
    const [search, setSearch] = useState("");
    const [items, setItems] = useState<Contribution[]>([]);
    const [stats, setStats] = useState<ContributionStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // O membro começa por ver o ano; a tesouraria, o mês
    const firstUser = useRef(true);
    useEffect(() => {
        if (user && firstUser.current) {
            firstUser.current = false;
            if (!canSeeFinance(user.role)) setPeriod("year");
        }
    }, [user]);

    const requestId = useRef(0);
    const filters = useRef({ period, search });
    filters.current = { period, search };

    const fetchList = useCallback(async () => {
        const id = ++requestId.current;
        const { period: p, search: q } = filters.current;
        const now = new Date();
        try {
            const data = await getContributions({
                year: p !== "all" ? now.getFullYear() : undefined,
                month: p === "month" ? now.getMonth() + 1 : undefined,
                search: q.trim() || undefined,
            });
            if (id === requestId.current) {
                setItems(data);
                setError(null);
            }
        } catch {
            if (id === requestId.current) setError("Não foi possível carregar as contribuições. Puxe para baixo para tentar de novo.");
        }
    }, []);

    // Os totais gerais só existem para a tesouraria. Se falharem, a lista continua a funcionar.
    const fetchStats = useCallback(async () => {
        if (!finance) return;
        try {
            setStats(await getContributionStats());
        } catch {
            setStats(null);
        }
    }, [finance]);

    useFocusEffect(
        useCallback(() => {
            if (!user) return;
            Promise.all([fetchList(), fetchStats()]).finally(() => setLoading(false));
        }, [user, fetchList, fetchStats])
    );

    const firstRun = useRef(true);
    useEffect(() => {
        if (firstRun.current) {
            firstRun.current = false;
            return;
        }
        setSearching(true);
        const timer = setTimeout(() => fetchList().finally(() => setSearching(false)), search ? 350 : 0);
        return () => clearTimeout(timer);
    }, [period, search, fetchList]);

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([fetchList(), fetchStats()]);
        setRefreshing(false);
    };

    const periodTotal = useMemo(() => items.reduce((sum, c) => sum + Number(c.amount), 0), [items]);
    const periodLabel = PERIODS.find((p) => p.key === period)?.label.toLowerCase() ?? "";

    const heroStats = finance
        ? stats
            ? [
                  { value: compact(stats.this_month), label: "MT este mês" },
                  { value: stats.this_month_count, label: "registos no mês" },
                  { value: stats.contributors, label: "contribuintes" },
              ]
            : null
        : [
              { value: compact(periodTotal), label: `MT ${periodLabel}` },
              { value: items.length, label: items.length === 1 ? "contribuição" : "contribuições" },
          ];

    const header = (
        <View>
            <ScreenHero
                title={finance ? "Contribuições" : "As minhas contribuições"}
                kicker={finance ? "Dízimos e ofertas" : "O seu histórico e recibos"}
                variant="floating"
            >
                {heroStats ? <HeroStats items={heroStats} /> : null}
            </ScreenHero>

            <View style={styles.controls}>
                <View style={styles.segmented}>
                    {PERIODS.filter((p) => finance || p.key !== "month").map((p) => {
                        const sel = period === p.key;
                        return (
                            <Pressable
                                key={p.key}
                                onPress={() => setPeriod(p.key)}
                                style={[styles.segment, sel && styles.segmentOn]}
                                accessibilityRole="tab"
                                accessibilityState={{ selected: sel }}
                            >
                                <Text style={[styles.segmentText, sel && styles.segmentTextOn]}>{p.label}</Text>
                            </Pressable>
                        );
                    })}
                </View>

                {finance && (
                    <View style={styles.search}>
                        <Ionicons name="search-outline" size={20} color={Colors.muted} />
                        <TextInput
                            value={search}
                            onChangeText={setSearch}
                            placeholder="Pesquisar por nome, código ou recibo"
                            placeholderTextColor="#B5A898"
                            style={styles.searchInput}
                            autoCorrect={false}
                            returnKeyType="search"
                        />
                        {searching ? (
                            <ActivityIndicator size="small" color={Colors.gold} />
                        ) : search ? (
                            <Pressable onPress={() => setSearch("")} hitSlop={10} accessibilityLabel="Limpar pesquisa">
                                <Ionicons name="close-circle" size={20} color="#B5A898" />
                            </Pressable>
                        ) : null}
                    </View>
                )}

                {/* Total do período escolhido */}
                {!loading && items.length > 0 && (
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>
                            {items.length} {items.length === 1 ? "contribuição" : "contribuições"} · {periodLabel}
                        </Text>
                        <Text style={styles.totalValue}>{formatMoney(periodTotal)}</Text>
                    </View>
                )}

                {/* Por categoria (tesouraria) */}
                {finance && stats && stats.by_category.length > 0 && period === "all" && !search && (
                    <View style={styles.catCard}>
                        <Text style={styles.catTitle}>Por categoria</Text>
                        {stats.by_category.slice(0, 5).map((cat) => {
                            const t = Number(stats.total_contributions) || 1;
                            const pct = Math.round((Number(cat.total) / t) * 100);
                            return (
                                <View key={cat.category_name} style={styles.catRow}>
                                    <View style={styles.catTop}>
                                        <Text style={styles.catName}>{cat.category_name}</Text>
                                        <Text style={styles.catValue}>{formatMoney(cat.total)}</Text>
                                    </View>
                                    <View style={styles.bar}>
                                        <View style={[styles.barFill, { width: `${pct}%` }]} />
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                )}

                {error ? (
                    <View style={styles.errorBox}>
                        <Ionicons name="cloud-offline-outline" size={18} color={Colors.error} />
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : null}
            </View>
        </View>
    );

    const empty = loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} size="large" color={Colors.wine} />
    ) : (
        <View style={styles.empty}>
            <View style={styles.emptyIcon}>
                <Ionicons name="wallet-outline" size={32} color={Colors.goldDark} />
            </View>
            <Text style={styles.emptyTitle}>
                {search.trim() ? "Nenhuma contribuição encontrada" : `Sem contribuições ${periodLabel}`}
            </Text>
            <Text style={styles.emptyText}>
                {search.trim()
                    ? "Experimente o nome, o código do membro ou o número do recibo."
                    : finance
                        ? "Registe os dízimos e ofertas entregues à paróquia."
                        : user?.member
                            ? "Quando a paróquia registar uma contribuição sua, o recibo aparece aqui."
                            : "A sua conta ainda não está ligada a uma ficha de membro."}
            </Text>
        </View>
    );

    return (
        <View style={styles.screen}>
            <FlatList
                key={`cols-${columns}`}
                data={loading ? [] : items}
                numColumns={columns}
                keyExtractor={(c) => String(c.id)}
                columnWrapperStyle={columns > 1 ? styles.gridRow : undefined}
                renderItem={({ item }) => (
                    <View style={columns > 1 ? { flex: 1 } : styles.item}>
                        <ContributionCard contribution={item} hideMember={!finance} />
                    </View>
                )}
                ListHeaderComponent={header}
                ListEmptyComponent={<View style={styles.item}>{empty}</View>}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.gold} colors={[Colors.wine]} />}
                contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (finance ? 110 : 32) }]}
            />

            {finance && (
                <Pressable
                    onPress={() => router.push("/contributions/create")}
                    style={({ pressed }) => [styles.fab, { bottom: insets.bottom + 20 }, pressed && { transform: [{ scale: 0.96 }] }]}
                    accessibilityRole="button"
                    accessibilityLabel="Registar contribuição"
                >
                    <Ionicons name="add" size={22} color={Colors.ivory} />
                    <Text style={styles.fabText}>Registar</Text>
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    content: { flexGrow: 1 },
    item: { width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20 },
    gridRow: { gap: 12, width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20 },
    controls: { width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20, marginTop: FLOAT_OVERLAP },

    segmented: {
        flexDirection: "row",
        padding: 4,
        borderRadius: 14,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
        marginBottom: 12,
        elevation: 4,
        shadowColor: Colors.night,
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },
    segment: { flex: 1, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" },
    segmentOn: { backgroundColor: Colors.wine },
    segmentText: { fontSize: 14, fontWeight: "700", color: Colors.muted },
    segmentTextOn: { color: Colors.ivory },

    search: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        height: 50,
        paddingHorizontal: 16,
        borderRadius: 14,
        backgroundColor: Colors.white,
        borderWidth: 1.5,
        borderColor: Colors.line,
        marginBottom: 12,
    },
    searchInput: { flex: 1, height: "100%", fontSize: 15, color: Colors.ink },

    totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12, paddingHorizontal: 4 },
    totalLabel: { fontSize: 13, color: Colors.muted },
    totalValue: { fontSize: 16, fontWeight: "800", color: "#2F6B4F" },

    catCard: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 16, marginBottom: 14, gap: 12 },
    catTitle: { fontSize: 14, fontWeight: "700", color: Colors.wine },
    catRow: { gap: 6 },
    catTop: { flexDirection: "row", justifyContent: "space-between" },
    catName: { fontSize: 14, fontWeight: "600", color: Colors.ink },
    catValue: { fontSize: 14, fontWeight: "700", color: Colors.ink },
    bar: { height: 8, borderRadius: 6, backgroundColor: "#F1ECE4", overflow: "hidden" },
    barFill: { height: "100%", borderRadius: 6, backgroundColor: Colors.gold },

    errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginBottom: 12, borderRadius: 12, backgroundColor: "#FBEAEA" },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },

    empty: { alignItems: "center", paddingTop: 40, paddingHorizontal: 24 },
    emptyIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: "rgba(201,162,74,0.16)", alignItems: "center", justifyContent: "center", marginBottom: 16 },
    emptyTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink, textAlign: "center" },
    emptyText: { fontSize: 14, color: Colors.muted, textAlign: "center", marginTop: 6, lineHeight: 20, maxWidth: 320 },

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