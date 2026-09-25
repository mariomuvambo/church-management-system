import { useCallback, useEffect, useRef, useState } from "react";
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

import GroupCard from "../../components/cards/GroupCard";
import ScreenHero, { FLOAT_OVERLAP, HeroStats } from "../../components/layout/ScreenHero";
import { getGroups, getGroupStats, type Group, type GroupStats } from "../../services/groups";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers, isParishStaff } from "../../utils/permissions";
import Colors from "../../theme/colors";

type Filter = "all" | "mine";

export default function GroupsScreen() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const columns = width >= 768 ? 2 : 1;

    const { user } = useCurrentUser();
    const staff = isParishStaff(user?.role);
    const canCreate = canManageMembers(user?.role);

    const [filter, setFilter] = useState<Filter>("all");
    const [search, setSearch] = useState("");
    const [items, setItems] = useState<Group[]>([]);
    const [stats, setStats] = useState<GroupStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const requestId = useRef(0);
    const filters = useRef({ filter, search });
    filters.current = { filter, search };

    const fetchList = useCallback(async () => {
        const id = ++requestId.current;
        const { filter: f, search: q } = filters.current;
        try {
            const data = await getGroups({ search: q.trim() || undefined, mine: f === "mine" });
            if (id === requestId.current) {
                setItems(data);
                setError(null);
            }
        } catch {
            if (id === requestId.current) setError("Não foi possível carregar os grupos. Puxe para baixo para tentar de novo.");
        }
    }, []);

    const fetchStats = useCallback(async () => {
        if (!staff) return;
        try {
            setStats(await getGroupStats());
        } catch {
            // Os totais são um extra
        }
    }, [staff]);

    useFocusEffect(
        useCallback(() => {
            Promise.all([fetchList(), fetchStats()]).finally(() => setLoading(false));
        }, [fetchList, fetchStats])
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
    }, [filter, search, fetchList]);

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([fetchList(), fetchStats()]);
        setRefreshing(false);
    };

    const header = (
        <View>
            <ScreenHero title="Grupos" kicker="Movimentos e pastorais" variant="floating">
                {staff && stats ? (
                    <HeroStats
                        items={[
                            { value: stats.groups, label: "grupos" },
                            { value: stats.memberships, label: "participações" },
                            { value: stats.without_leader, label: "sem líder" },
                        ]}
                    />
                ) : null}
            </ScreenHero>

            <View style={styles.controls}>
                <View style={styles.segmented}>
                    {(["all", "mine"] as Filter[]).map((f) => {
                        const sel = filter === f;
                        return (
                            <Pressable
                                key={f}
                                onPress={() => setFilter(f)}
                                style={[styles.segment, sel && styles.segmentOn]}
                                accessibilityRole="tab"
                                accessibilityState={{ selected: sel }}
                            >
                                <Text style={[styles.segmentText, sel && styles.segmentTextOn]}>
                                    {f === "all" ? "Todos" : "Os meus grupos"}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>

                <View style={styles.search}>
                    <Ionicons name="search-outline" size={20} color={Colors.muted} />
                    <TextInput
                        value={search}
                        onChangeText={setSearch}
                        placeholder="Pesquisar grupo"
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
                <Ionicons name="people-circle-outline" size={34} color={Colors.goldDark} />
            </View>
            <Text style={styles.emptyTitle}>
                {search.trim() ? "Nenhum grupo encontrado" : filter === "mine" ? "Ainda não participa em nenhum grupo" : "Ainda não há grupos"}
            </Text>
            <Text style={styles.emptyText}>
                {search.trim()
                    ? "Experimente outra pesquisa."
                    : filter === "mine"
                        ? "Veja os grupos em «Todos» e toque em «Quero participar»."
                        : canCreate
                            ? "Crie o primeiro grupo: o coro, os jovens, a catequese…"
                            : "Os grupos da paróquia aparecem aqui."}
            </Text>
        </View>
    );

    return (
        <View style={styles.screen}>
            <FlatList
                key={`cols-${columns}`}
                data={loading ? [] : items}
                numColumns={columns}
                keyExtractor={(g) => String(g.id)}
                columnWrapperStyle={columns > 1 ? styles.gridRow : undefined}
                renderItem={({ item }) => (
                    <View style={columns > 1 ? { flex: 1 } : styles.item}>
                        <GroupCard group={item} />
                    </View>
                )}
                ListHeaderComponent={header}
                ListEmptyComponent={<View style={styles.item}>{empty}</View>}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.gold} colors={[Colors.wine]} />}
                contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (canCreate ? 110 : 32) }]}
            />

            {canCreate && (
                <Pressable
                    onPress={() => router.push("/groups/create")}
                    style={({ pressed }) => [styles.fab, { bottom: insets.bottom + 20 }, pressed && { transform: [{ scale: 0.96 }] }]}
                    accessibilityRole="button"
                    accessibilityLabel="Criar grupo"
                >
                    <Ionicons name="add" size={22} color={Colors.ivory} />
                    <Text style={styles.fabText}>Novo grupo</Text>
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
    segmentText: { fontSize: 15, fontWeight: "700", color: Colors.muted },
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
        marginBottom: 14,
    },
    searchInput: { flex: 1, height: "100%", fontSize: 15, color: Colors.ink },

    errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginBottom: 12, borderRadius: 12, backgroundColor: "#FBEAEA" },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },

    empty: { alignItems: "center", paddingTop: 48, paddingHorizontal: 24 },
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