import { useCallback, useEffect, useRef, useState } from "react";
import {
    View,
    Text,
    TextInput,
    FlatList,
    Pressable,
    RefreshControl,
    ActivityIndicator,
    StatusBar,
    StyleSheet,
    useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import EventCard from "../../components/cards/EventCard";
import NotificationBell from "../../components/notifications/NotificationBell";
import { getEvents, getEventStats, type EventStats, type ParishEvent } from "../../services/events";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers, isParishStaff } from "../../utils/permissions";
import Colors, { fonts } from "../../theme/colors";

type When = "upcoming" | "past";

export default function EventsScreen() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const columns = width >= 768 ? 2 : 1;

    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
    const staff = isParishStaff(user?.role);
    const canCreate = canManageMembers(user?.role);

    const [when, setWhen] = useState<When>("upcoming");
    const [search, setSearch] = useState("");
    const [items, setItems] = useState<ParishEvent[]>([]);
    const [stats, setStats] = useState<EventStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const requestId = useRef(0);
    const filters = useRef({ when, search });
    filters.current = { when, search };

    const fetchList = useCallback(async () => {
        const id = ++requestId.current;
        const { when: w, search: q } = filters.current;
        try {
            const data = await getEvents({ when: w, search: q.trim() || undefined });
            if (id === requestId.current) {
                setItems(data);
                setError(null);
            }
        } catch {
            if (id === requestId.current) setError("Não foi possível carregar os eventos. Puxe para baixo para tentar de novo.");
        }
    }, []);

    const fetchStats = useCallback(async () => {
        if (!staff) return;
        try {
            setStats(await getEventStats());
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
    }, [when, search, fetchList]);

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([fetchList(), fetchStats()]);
        setRefreshing(false);
    };

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    const header = (
        <View>
            {/* ---------- Cabeçalho vinho, como no painel ---------- */}
            <LinearGradient
                colors={[Colors.wine, "#2E0F2A", Colors.night]}
                style={[styles.hero, { paddingTop: insets.top + 16 }]}
            >
                <View style={styles.heroInner}>
                    <View style={styles.titleRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.kicker}>Agenda da paróquia</Text>
                            <Text style={[styles.title, titleFont]}>Eventos</Text>
                        </View>
                        <NotificationBell tone="light" />
                    </View>

                    {staff && stats ? (
                        <View style={styles.heroStats}>
                            <HeroStat value={stats.upcoming} label="próximos" />
                            <View style={styles.heroDivider} />
                            <HeroStat value={stats.participants} label="inscrições" />
                            <View style={styles.heroDivider} />
                            <HeroStat value={`${stats.attendance_rate}%`} label="presença" />
                        </View>
                    ) : null}
                </View>
            </LinearGradient>

            {/* ---------- Controlos, a flutuar sobre o cabeçalho ---------- */}
            <View style={styles.controls}>
                <View style={styles.segmented}>
                    {(["upcoming", "past"] as When[]).map((w) => {
                        const sel = when === w;
                        return (
                            <Pressable
                                key={w}
                                onPress={() => setWhen(w)}
                                style={[styles.segment, sel && styles.segmentOn]}
                                accessibilityRole="tab"
                                accessibilityState={{ selected: sel }}
                            >
                                <Text style={[styles.segmentText, sel && styles.segmentTextOn]}>
                                    {w === "upcoming" ? "Próximos" : "Passados"}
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
                        placeholder="Pesquisar por título, local ou organizador"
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
                <Ionicons name="calendar-clear-outline" size={32} color={Colors.goldDark} />
            </View>
            <Text style={styles.emptyTitle}>
                {search.trim() ? "Nenhum evento encontrado" : when === "upcoming" ? "Sem eventos marcados" : "Sem eventos passados"}
            </Text>
            <Text style={styles.emptyText}>
                {search.trim()
                    ? "Experimente outra pesquisa."
                    : when === "upcoming"
                        ? canCreate
                            ? "Crie o próximo evento e a comunidade recebe logo o aviso."
                            : "Os próximos eventos da paróquia aparecem aqui."
                        : "Os eventos que já aconteceram ficam guardados aqui."}
            </Text>
        </View>
    );

    return (
        <View style={styles.screen}>
            <StatusBar barStyle="light-content" />
            <FlatList
                key={`cols-${columns}`}
                data={loading ? [] : items}
                numColumns={columns}
                keyExtractor={(e) => String(e.id)}
                columnWrapperStyle={columns > 1 ? styles.gridRow : undefined}
                renderItem={({ item }) => (
                    <View style={columns > 1 ? { flex: 1 } : styles.item}>
                        <EventCard event={item} />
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
                    onPress={() => router.push("/events/create")}
                    style={({ pressed }) => [styles.fab, { bottom: insets.bottom + 20 }, pressed && { transform: [{ scale: 0.96 }] }]}
                    accessibilityRole="button"
                    accessibilityLabel="Criar evento"
                >
                    <Ionicons name="add" size={22} color={Colors.ivory} />
                    <Text style={styles.fabText}>Novo evento</Text>
                </Pressable>
            )}
        </View>
    );
}

function HeroStat({ value, label }: { value: number | string; label: string }) {
    return (
        <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={styles.heroValue}>{value}</Text>
            <Text style={styles.heroLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    content: { flexGrow: 1 },
    // Largura máxima e margens dos cartões (o cabeçalho ocupa o ecrã todo)
    item: { width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20 },
    gridRow: { gap: 12, width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20 },

    hero: { paddingHorizontal: 20, paddingBottom: 56, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
    heroInner: { width: "100%", maxWidth: 960, alignSelf: "center" },
    titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    kicker: { color: "rgba(250,246,238,0.7)", fontSize: 14 },
    title: { fontSize: 34, color: Colors.ivory, marginTop: 2 },
    heroStats: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 18,
        paddingVertical: 12,
        borderRadius: 16,
        backgroundColor: "rgba(250,246,238,0.08)",
        borderWidth: 1,
        borderColor: "rgba(201,162,74,0.35)",
    },
    heroValue: { color: Colors.ivory, fontSize: 22, fontWeight: "800" },
    heroLabel: { color: "rgba(250,246,238,0.7)", fontSize: 12, marginTop: 2 },
    heroDivider: { width: 1, height: 28, backgroundColor: "rgba(201,162,74,0.35)" },

    controls: { width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20, marginTop: -36 },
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