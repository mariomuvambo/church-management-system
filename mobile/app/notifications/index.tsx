import { useCallback, useMemo, useState } from "react";
import {
    View,
    Text,
    SectionList,
    Pressable,
    RefreshControl,
    ActivityIndicator,
    StyleSheet,
} from "react-native";
import { Stack, router, useFocusEffect } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import {
    getNotifications,
    markAllNotificationsRead,
    markNotificationRead,
} from "../../services/notifications";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers } from "../../utils/permissions";
import Colors, { fonts } from "../../theme/colors";
import type { AppNotification, NotificationKind } from "../../types/notifications";

const KIND_ICON: Record<NotificationKind, { name: string; lib: "ion" | "mci" }> = {
    ANNOUNCEMENT: { name: "megaphone-outline", lib: "ion" },
    EVENT: { name: "calendar-outline", lib: "ion" },
    SACRAMENT: { name: "cross-outline", lib: "mci" },
    ACCOUNT: { name: "person-circle-outline", lib: "ion" },
    SYSTEM: { name: "information-circle-outline", lib: "ion" },
};

const timeAgo = (iso: string) => {
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return "agora";
    if (diff < 3600) return `há ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `há ${Math.floor(diff / 3600)} h`;
    const days = Math.floor(diff / 86400);
    if (days === 1) return "ontem";
    if (days < 7) return `há ${days} dias`;
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};

const sectionOf = (iso: string) => {
    const d = new Date(iso);
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    if (d.getTime() >= start) return "Hoje";
    if (d.getTime() >= start - 6 * 86400000) return "Esta semana";
    return "Mais antigas";
};

export default function NotificationsScreen() {
    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
    const canAnnounce = canManageMembers(user?.role);

    const [items, setItems] = useState<AppNotification[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setItems(await getNotifications());
            setError(null);
        } catch {
            setError("Não foi possível carregar as notificações. Puxe para baixo para tentar de novo.");
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const sections = useMemo(() => {
        const order = ["Hoje", "Esta semana", "Mais antigas"];
        const groups: Record<string, AppNotification[]> = {};
        items.forEach((n) => (groups[sectionOf(n.created_at)] ??= []).push(n));
        return order.filter((t) => groups[t]).map((title) => ({ title, data: groups[title] }));
    }, [items]);

    const unread = items.filter((n) => !n.read).length;

    const open = async (n: AppNotification) => {
        if (!n.read) {
            setItems((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
            markNotificationRead(n.id).catch(() => {});
        }
        if (typeof n.data?.route === "string") router.push(n.data.route as any);
    };

    const readAll = async () => {
        setItems((list) => list.map((x) => ({ ...x, read: true })));
        markAllNotificationsRead().catch(load);
    };

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <Stack.Screen options={{ headerShown: false }} />

            <View style={styles.header}>
                <Pressable onPress={() => router.back()} style={styles.back} hitSlop={10} accessibilityLabel="Voltar">
                    <Ionicons name="chevron-back" size={22} color={Colors.ink} />
                </Pressable>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, titleFont]}>Notificações</Text>
                    <Text style={styles.subtitle}>
                        {loading ? "A carregar…" : unread ? `${unread} por ler` : "Tudo lido"}
                    </Text>
                </View>
                {unread > 0 && (
                    <Pressable onPress={readAll} hitSlop={8} style={styles.readAll}>
                        <Ionicons name="checkmark-done" size={18} color={Colors.wine} />
                        <Text style={styles.readAllText}>Ler todas</Text>
                    </Pressable>
                )}
            </View>

            {loading ? (
                <ActivityIndicator style={{ marginTop: 48 }} size="large" color={Colors.wine} />
            ) : (
                <SectionList
                    sections={sections}
                    keyExtractor={(n) => String(n.id)}
                    stickySectionHeadersEnabled={false}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (canAnnounce ? 110 : 32) }]}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={async () => {
                                setRefreshing(true);
                                await load();
                                setRefreshing(false);
                            }}
                            tintColor={Colors.gold}
                            colors={[Colors.wine]}
                        />
                    }
                    ListHeaderComponent={
                        error ? (
                            <View style={styles.errorBox}>
                                <Ionicons name="cloud-offline-outline" size={18} color={Colors.error} />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        ) : null
                    }
                    renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
                    renderItem={({ item }) => <Row item={item} onPress={() => open(item)} />}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <View style={styles.emptyIcon}>
                                <Ionicons name="notifications-outline" size={32} color={Colors.goldDark} />
                            </View>
                            <Text style={styles.emptyTitle}>Sem notificações</Text>
                            <Text style={styles.emptyText}>
                                Avisos da paróquia, novos eventos e registos de sacramentos vão aparecer aqui.
                            </Text>
                        </View>
                    }
                />
            )}

            {canAnnounce && (
                <Pressable
                    onPress={() => router.push("/notifications/new")}
                    style={({ pressed }) => [styles.fab, { bottom: insets.bottom + 20 }, pressed && { transform: [{ scale: 0.96 }] }]}
                    accessibilityRole="button"
                    accessibilityLabel="Enviar aviso à paróquia"
                >
                    <Ionicons name="megaphone" size={20} color={Colors.ivory} />
                    <Text style={styles.fabText}>Novo aviso</Text>
                </Pressable>
            )}
        </View>
    );
}

function Row({ item, onPress }: { item: AppNotification; onPress: () => void }) {
    const icon = KIND_ICON[item.kind] ?? KIND_ICON.SYSTEM;
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.row, !item.read && styles.rowUnread, pressed && styles.rowPressed]}
            accessibilityRole="button"
            accessibilityLabel={`${item.read ? "" : "Por ler. "}${item.title}. ${item.body}`}
        >
            <View style={[styles.icon, !item.read && styles.iconUnread]}>
                {icon.lib === "mci" ? (
                    <MaterialCommunityIcons name={icon.name as any} size={20} color={item.read ? Colors.muted : Colors.ivory} />
                ) : (
                    <Ionicons name={icon.name as any} size={20} color={item.read ? Colors.muted : Colors.ivory} />
                )}
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
                <View style={styles.rowTop}>
                    <Text style={[styles.rowTitle, !item.read && { fontWeight: "800" }]} numberOfLines={1}>
                        {item.title}
                    </Text>
                    <Text style={styles.time}>{timeAgo(item.created_at)}</Text>
                </View>
                {item.body ? (
                    <Text style={styles.body} numberOfLines={3}>
                        {item.body}
                    </Text>
                ) : null}
            </View>
            {!item.read && <View style={styles.dot} />}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.line,
    },
    back: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    title: { fontSize: 28, color: Colors.ink },
    subtitle: { fontSize: 13, color: Colors.muted },
    readAll: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 6 },
    readAllText: { color: Colors.wine, fontWeight: "700", fontSize: 14 },

    content: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: 20, flexGrow: 1 },
    section: { fontSize: 13, fontWeight: "700", color: Colors.muted, marginTop: 20, marginBottom: 8, marginLeft: 4, letterSpacing: 0.5 },

    row: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        padding: 14,
        marginBottom: 10,
        borderRadius: 16,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    rowUnread: { borderColor: "rgba(201,162,74,0.6)", backgroundColor: "#FFFDF7" },
    rowPressed: { borderColor: Colors.gold },
    icon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F1ECE4",
    },
    iconUnread: { backgroundColor: Colors.wine },
    rowTop: { flexDirection: "row", alignItems: "baseline", gap: 8 },
    rowTitle: { flex: 1, fontSize: 15, fontWeight: "600", color: Colors.ink },
    time: { fontSize: 12, color: Colors.muted },
    body: { fontSize: 14, color: Colors.muted, marginTop: 3, lineHeight: 20 },
    dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: Colors.gold, marginTop: 6 },

    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        padding: 12,
        marginTop: 16,
        borderRadius: 12,
        backgroundColor: "#FBEAEA",
    },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },

    empty: { alignItems: "center", paddingTop: 64, paddingHorizontal: 24 },
    emptyIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(201,162,74,0.16)",
        marginBottom: 16,
    },
    emptyTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink },
    emptyText: { fontSize: 14, color: Colors.muted, textAlign: "center", marginTop: 6, lineHeight: 20, maxWidth: 300 },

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
