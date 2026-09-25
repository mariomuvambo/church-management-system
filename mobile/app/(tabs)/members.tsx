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
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import MemberCard from "../../components/cards/MemberCard";
import ScreenHero, { FLOAT_OVERLAP, HeroStats } from "../../components/layout/ScreenHero";
import { getMembers, searchMembers } from "../../services/members";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers } from "../../utils/permissions";
import Colors, { fonts } from "../../theme/colors";
import type { Member } from "../../types/members";

type Filter = "all" | "active" | "inactive";

const FILTERS: { key: Filter; label: string }[] = [
    { key: "all", label: "Todos" },
    { key: "active", label: "Ativos" },
    { key: "inactive", label: "Inativos" },
];

const MAX_WIDTH = 960;

export default function MembersScreen() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const columns = width >= 768 ? 2 : 1;

    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
    const canManage = canManageMembers(user?.role);

    const [members, setMembers] = useState<Member[]>([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<Filter>("all");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searching, setSearching] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Garante que só a resposta do último pedido é usada
    const requestId = useRef(0);
    const searchRef = useRef(search);
    searchRef.current = search;

    const fetchMembers = useCallback(async (term: string) => {
        const id = ++requestId.current;
        try {
            const clean = term.trim();
            const data = clean ? await searchMembers(clean) : await getMembers();
            if (id === requestId.current) {
                setMembers(data);
                setError(null);
            }
        } catch {
            if (id === requestId.current) {
                setError("Não foi possível carregar os membros. Puxe para baixo para tentar de novo.");
            }
        }
    }, []);

    // Carrega ao abrir e ao voltar a este ecrã (ex.: depois de criar ou eliminar)
    useFocusEffect(
        useCallback(() => {
            fetchMembers(searchRef.current).finally(() => setLoading(false));
        }, [fetchMembers])
    );

    // Pesquisa com atraso de 350 ms
    const firstRun = useRef(true);
    useEffect(() => {
        if (firstRun.current) {
            firstRun.current = false;
            return;
        }
        setSearching(true);
        const timer = setTimeout(() => {
            fetchMembers(search).finally(() => setSearching(false));
        }, 350);
        return () => clearTimeout(timer);
    }, [search, fetchMembers]);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchMembers(search);
        setRefreshing(false);
    };

    const visible = useMemo(() => {
        if (filter === "active") return members.filter((m) => m.active);
        if (filter === "inactive") return members.filter((m) => !m.active);
        return members;
    }, [members, filter]);

    const activeCount = useMemo(() => members.filter((m) => m.active).length, [members]);

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    const header = (
        <View>
            <ScreenHero title="Membros" kicker="A comunidade" variant="floating">
                {!loading ? (
                    <HeroStats
                        items={[
                            { value: members.length, label: members.length === 1 ? "fiel" : "fiéis" },
                            { value: activeCount, label: "ativos" },
                            { value: members.length - activeCount, label: "inativos" },
                        ]}
                    />
                ) : null}
            </ScreenHero>

            <View style={styles.headerWrap}>

            {/* Pesquisa */}
            <View style={styles.search}>
                <Ionicons name="search-outline" size={20} color={Colors.muted} />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Pesquisar por nome, código ou telefone"
                    placeholderTextColor="#B5A898"
                    style={styles.searchInput}
                    autoCorrect={false}
                    returnKeyType="search"
                    accessibilityLabel="Pesquisar membros"
                />
                {searching ? (
                    <ActivityIndicator size="small" color={Colors.gold} />
                ) : search ? (
                    <Pressable onPress={() => setSearch("")} hitSlop={10} accessibilityLabel="Limpar pesquisa">
                        <Ionicons name="close-circle" size={20} color="#B5A898" />
                    </Pressable>
                ) : null}
            </View>

            {/* Filtros */}
            <View style={styles.chips}>
                {FILTERS.map((f) => {
                    const selected = filter === f.key;
                    return (
                        <Pressable
                            key={f.key}
                            onPress={() => setFilter(f.key)}
                            style={[styles.chip, selected && styles.chipSelected]}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                        >
                            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                                {f.label}
                            </Text>
                        </Pressable>
                    );
                })}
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
        <View>
            {[0, 1, 2, 3].map((i) => (
                <View key={i} style={styles.skeleton}>
                    <View style={styles.skelAvatar} />
                    <View style={{ flex: 1, gap: 8 }}>
                        <View style={[styles.skelLine, { width: "60%" }]} />
                        <View style={[styles.skelLine, { width: "35%" }]} />
                    </View>
                </View>
            ))}
        </View>
    ) : (
        <View style={styles.empty}>
            <View style={styles.emptyIcon}>
                <Ionicons name="people-outline" size={34} color={Colors.goldDark} />
            </View>
            <Text style={styles.emptyTitle}>
                {search.trim() ? `Nenhum resultado para “${search.trim()}”` : "Ainda não há membros"}
            </Text>
            <Text style={styles.emptyText}>
                {search.trim()
                    ? "Verifique a ortografia ou pesquise pelo código do membro."
                    : canManage
                        ? "Registe o primeiro fiel da paróquia."
                        : "Os membros registados pela secretaria aparecem aqui."}
            </Text>
            {!search.trim() && canManage && (
                <Pressable style={styles.emptyButton} onPress={() => router.push("/members/create")}>
                    <Ionicons name="person-add-outline" size={18} color={Colors.ivory} />
                    <Text style={styles.emptyButtonText}>Registar membro</Text>
                </Pressable>
            )}
        </View>
    );

    return (
        <View style={styles.screen}>
            <FlatList
                key={`cols-${columns}`}
                data={loading ? [] : visible}
                numColumns={columns}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                    <View style={columns > 1 ? styles.gridCell : styles.item}>
                        <MemberCard member={item} />
                    </View>
                )}
                columnWrapperStyle={columns > 1 ? styles.gridRow : undefined}
                ListHeaderComponent={header}
                ListEmptyComponent={<View style={styles.item}>{empty}</View>}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.gold} colors={[Colors.wine]} />
                }
                contentContainerStyle={[
                    styles.content,
                    { paddingBottom: insets.bottom + (canManage ? 110 : 32) },
                ]}
            />

            {canManage && (
                <Pressable
                    onPress={() => router.push("/members/create")}
                    style={({ pressed }) => [
                        styles.fab,
                        { bottom: insets.bottom + 20 },
                        pressed && { transform: [{ scale: 0.96 }] },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Registar novo membro"
                >
                    <Ionicons name="person-add" size={20} color={Colors.ivory} />
                    <Text style={styles.fabText}>Novo membro</Text>
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.ivory,
    },
    content: {
        flexGrow: 1,
    },
    item: {
        width: "100%",
        maxWidth: MAX_WIDTH,
        alignSelf: "center",
        paddingHorizontal: 20,
    },
    headerWrap: {
        width: "100%",
        maxWidth: MAX_WIDTH,
        alignSelf: "center",
        paddingHorizontal: 20,
        marginTop: FLOAT_OVERLAP,
        paddingBottom: 8,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 18,
    },
    title: {
        fontSize: 34,
        color: Colors.ink,
    },
    subtitle: {
        fontSize: 14,
        color: Colors.muted,
        marginTop: 2,
    },
    headerIcon: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: Colors.wine,
        alignItems: "center",
        justifyContent: "center",
    },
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
        elevation: 4,
        shadowColor: Colors.night,
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },
    searchInput: {
        flex: 1,
        height: "100%",
        fontSize: 15,
        color: Colors.ink,
    },
    chips: {
        flexDirection: "row",
        gap: 8,
        marginTop: 14,
        marginBottom: 14,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.line,
        backgroundColor: Colors.white,
    },
    chipSelected: {
        backgroundColor: Colors.wine,
        borderColor: Colors.wine,
    },
    chipText: {
        fontSize: 14,
        fontWeight: "600",
        color: Colors.muted,
    },
    chipTextSelected: {
        color: Colors.ivory,
    },
    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        padding: 12,
        marginBottom: 12,
        borderRadius: 12,
        backgroundColor: "#FBEAEA",
    },
    errorText: {
        flex: 1,
        fontSize: 14,
        color: Colors.error,
    },
    gridRow: {
        gap: 12,
        width: "100%",
        maxWidth: MAX_WIDTH,
        alignSelf: "center",
        paddingHorizontal: 20,
    },
    gridCell: {
        flex: 1,
    },
    skeleton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 14,
        marginBottom: 12,
        borderRadius: 18,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    skelAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: "#EFE7DA",
    },
    skelLine: {
        height: 12,
        borderRadius: 6,
        backgroundColor: "#EFE7DA",
    },
    empty: {
        alignItems: "center",
        paddingTop: 48,
        paddingHorizontal: 24,
    },
    emptyIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: "rgba(201,162,74,0.16)",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: Colors.ink,
        textAlign: "center",
    },
    emptyText: {
        fontSize: 14,
        color: Colors.muted,
        textAlign: "center",
        marginTop: 6,
        lineHeight: 20,
        maxWidth: 320,
    },
    emptyButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 20,
        paddingHorizontal: 20,
        height: 48,
        borderRadius: 14,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
    },
    emptyButtonText: {
        color: Colors.ivory,
        fontWeight: "700",
        fontSize: 15,
    },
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
    fabText: {
        color: Colors.ivory,
        fontWeight: "700",
        fontSize: 15,
    },
});