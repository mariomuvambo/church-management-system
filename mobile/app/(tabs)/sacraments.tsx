import { useCallback, useEffect, useRef, useState } from "react";
import {
    View,
    Text,
    TextInput,
    FlatList,
    ScrollView,
    Pressable,
    RefreshControl,
    ActivityIndicator,
    StyleSheet,
    useWindowDimensions,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import SacramentCard from "../../components/cards/SacramentCard";
import ScreenHero, { FLOAT_OVERLAP, HeroStats } from "../../components/layout/ScreenHero";
import {
    getSacraments,
    getSacramentStats,
    SACRAMENT_META,
    SACRAMENT_ORDER,
    type Sacrament,
    type SacramentStats,
    type SacramentType,
} from "../../services/sacraments";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers, isParishStaff } from "../../utils/permissions";
import Colors, { fonts } from "../../theme/colors";

export default function SacramentsScreen() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const columns = width >= 768 ? 2 : 1;

    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
    const staff = isParishStaff(user?.role);
    const canCreate = canManageMembers(user?.role);

    const [items, setItems] = useState<Sacrament[]>([]);
    const [stats, setStats] = useState<SacramentStats | null>(null);
    const [type, setType] = useState<SacramentType | null>(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const requestId = useRef(0);
    const filters = useRef({ type, search });
    filters.current = { type, search };

    const fetchList = useCallback(async () => {
        const id = ++requestId.current;
        const { type: t, search: q } = filters.current;
        try {
            const data = await getSacraments({ type: t ?? undefined, search: q.trim() || undefined });
            if (id === requestId.current) {
                setItems(data);
                setError(null);
            }
        } catch {
            if (id === requestId.current) setError("Não foi possível carregar os registos. Puxe para baixo para tentar de novo.");
        }
    }, []);

    const fetchStats = useCallback(async () => {
        if (!staff) return;
        try {
            setStats(await getSacramentStats());
        } catch {
            // Os totais são um extra: a lista continua a funcionar sem eles
        }
    }, [staff]);

    useFocusEffect(
        useCallback(() => {
            Promise.all([fetchList(), fetchStats()]).finally(() => setLoading(false));
        }, [fetchList, fetchStats])
    );

    // Filtro por tipo: imediato. Pesquisa: com atraso.
    const firstRun = useRef(true);
    useEffect(() => {
        if (firstRun.current) {
            firstRun.current = false;
            return;
        }
        setSearching(true);
        const timer = setTimeout(() => fetchList().finally(() => setSearching(false)), search ? 350 : 0);
        return () => clearTimeout(timer);
    }, [type, search, fetchList]);

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([fetchList(), fetchStats()]);
        setRefreshing(false);
    };

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    const header = (
        <View>
            <ScreenHero
                title={staff ? "Sacramentos" : "Os meus sacramentos"}
                kicker="Registos no livro da paróquia"
                variant={staff ? "floating" : "compact"}
            >
                {staff && stats ? (
                    <HeroStats
                        items={[
                            { value: stats.total, label: "registos" },
                            { value: stats.this_year, label: "este ano" },
                        ]}
                    />
                ) : null}
            </ScreenHero>

            {/* Para um membro não há controlos a flutuar, por isso a lista começa logo abaixo */}
            <View style={[styles.controls, !staff && { marginTop: 16 }]}>

            {/* ---------- Totais por tipo (tocar filtra) ---------- */}
            {staff && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stats}>
                    {SACRAMENT_ORDER.map((t) => {
                        const meta = SACRAMENT_META[t];
                        const sel = type === t;
                        return (
                            <Pressable
                                key={t}
                                onPress={() => setType(sel ? null : t)}
                                style={[styles.stat, sel && { borderColor: meta.color, backgroundColor: `${meta.color}12` }]}
                                accessibilityRole="button"
                                accessibilityState={{ selected: sel }}
                                accessibilityLabel={`${meta.short}: ${stats?.[meta.statKey] ?? 0}`}
                            >
                                <View style={[styles.statIcon, { backgroundColor: meta.color }]}>
                                    <MaterialCommunityIcons name={meta.icon as any} size={16} color="#FFFFFF" />
                                </View>
                                <Text style={[styles.statValue, titleFont]}>{stats?.[meta.statKey] ?? "—"}</Text>
                                <Text style={styles.statLabel}>{meta.short}</Text>
                            </Pressable>
                        );
                    })}
                </ScrollView>
            )}

            {/* ---------- Pesquisa ---------- */}
            {staff && (
                <View style={styles.search}>
                    <Ionicons name="search-outline" size={20} color={Colors.muted} />
                    <TextInput
                        value={search}
                        onChangeText={setSearch}
                        placeholder="Pesquisar por nome, código ou celebrante"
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

            {type ? (
                <Pressable onPress={() => setType(null)} style={styles.activeFilter}>
                    <Text style={styles.activeFilterText}>A mostrar só: {SACRAMENT_META[type].short}</Text>
                    <Ionicons name="close" size={16} color={Colors.wine} />
                </Pressable>
            ) : null}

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
                <MaterialCommunityIcons name="book-cross" size={32} color={Colors.goldDark} />
            </View>
            <Text style={styles.emptyTitle}>
                {search.trim() || type ? "Nenhum registo encontrado" : staff ? "Ainda sem registos" : "Ainda sem sacramentos registados"}
            </Text>
            <Text style={styles.emptyText}>
                {search.trim() || type
                    ? "Experimente outra pesquisa ou retire o filtro."
                    : staff
                        ? "Os batismos, comunhões, crismas e casamentos registados aparecem aqui."
                        : "Quando a paróquia registar os seus sacramentos, vai vê-los aqui."}
            </Text>
        </View>
    );

    return (
        <View style={styles.screen}>
            <FlatList
                key={`cols-${columns}`}
                data={loading ? [] : items}
                numColumns={columns}
                keyExtractor={(s) => String(s.id)}
                columnWrapperStyle={columns > 1 ? styles.gridRow : undefined}
                renderItem={({ item }) => (
                    <View style={columns > 1 ? { flex: 1 } : styles.item}>
                        <SacramentCard sacrament={item} hideMember={!staff} />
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
                    onPress={() => router.push("/sacraments/create")}
                    style={({ pressed }) => [styles.fab, { bottom: insets.bottom + 20 }, pressed && { transform: [{ scale: 0.96 }] }]}
                    accessibilityRole="button"
                    accessibilityLabel="Registar sacramento"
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

    stats: { gap: 10, paddingTop: 2, paddingBottom: 14 },
    stat: {
        width: 108,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: Colors.white,
        elevation: 4,
        shadowColor: Colors.night,
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },
    statIcon: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
    statValue: { fontSize: 28, color: Colors.ink, marginTop: 6 },
    statLabel: { fontSize: 12, fontWeight: "600", color: Colors.muted },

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

    activeFilter: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: "rgba(74,14,28,0.08)",
        marginBottom: 12,
    },
    activeFilterText: { fontSize: 13, fontWeight: "700", color: Colors.wine },

    errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginBottom: 12, borderRadius: 12, backgroundColor: "#FBEAEA" },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },

    empty: { alignItems: "center", paddingTop: 48, paddingHorizontal: 24 },
    emptyIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: "rgba(201,162,74,0.16)",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
    },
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