import { useCallback, useState, useEffect } from "react";
import { registerDeviceForPush, usePushNavigation } from "../../hooks/usePushNotifications";

import {
    View,
    Text,
    ScrollView,
    Pressable,
    RefreshControl,
    StyleSheet,
    useWindowDimensions,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import NotificationBell from "../../components/notifications/NotificationBell";
import { getDashboard } from "../../services/dashboard";
import { getNotifications } from "../../services/notifications";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers, canSeeFinance, isParishStaff } from "../../utils/permissions";
import Colors, { fonts } from "../../theme/colors";
import { ROLE_LABELS, type UserRole } from "../../types/members";
import type { AppNotification } from "../../types/notifications";

// ---------- Formatação ----------

const WEEKDAYS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? "Bom dia" : h < 19 ? "Boa tarde" : "Boa noite";
};

const todayLabel = () => {
    const d = new Date();
    const text = `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
    // Só a primeira letra em maiúscula: "Segunda-feira, 9 de novembro"
    return text.charAt(0).toUpperCase() + text.slice(1);
};

// 125000.5 -> "125 000,50 MT" (o Django pode enviar números como texto)
const money = (value: unknown) => {
    const n = Number(value ?? 0);
    if (!Number.isFinite(n)) return "— MT";
    const [int, dec] = Math.abs(n).toFixed(2).split(".");
    return `${n < 0 ? "−" : ""}${int.replace(/\B(?=(\d{3})+(?!\d))/g, " ")},${dec} MT`;
};

const num = (value: unknown) => {
    const n = Number(value ?? 0);
    return Number.isFinite(n) ? n.toLocaleString("pt-PT") : "—";
};

const clampPct = (value: unknown) => Math.max(0, Math.min(100, Number(value) || 0));

// ---------- Ações rápidas por papel ----------

type Action = {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    route: string;
    roles: UserRole[];
};

const ACTIONS: Action[] = [
    { icon: "person-add-outline", label: "Novo membro", route: "/members/create", roles: ["ADMIN", "PADRE", "SECRETARIO"] },
    { icon: "megaphone-outline", label: "Novo aviso", route: "/notifications/new", roles: ["ADMIN", "PADRE", "SECRETARIO"] },
    { icon: "calendar-outline", label: "Novo evento", route: "/events/create", roles: ["ADMIN", "PADRE", "SECRETARIO"] },
    { icon: "wallet-outline", label: "Contribuição", route: "/contributions/create", roles: ["ADMIN", "PADRE", "TESOUREIRO"] },
    { icon: "document-text-outline", label: "Relatórios", route: "/reports/financial", roles: ["ADMIN", "PADRE", "TESOUREIRO"] },
    { icon: "people-outline", label: "Membros", route: "/members", roles: ["CATEQUISTA"] },
    { icon: "calendar-outline", label: "Eventos", route: "/events", roles: ["CATEQUISTA", "MEMBRO", "TESOUREIRO"] },
    { icon: "person-circle-outline", label: "O meu perfil", route: "/profile", roles: ["MEMBRO", "CATEQUISTA"] },
    { icon: "shield-checkmark-outline", label: "Certidões", route: "/certificates", roles: ["ADMIN", "PADRE", "SECRETARIO"] },
    { icon: "mail-unread-outline", label: "Pedidos", route: "/users/requests", roles: ["ADMIN"] },
];

// ---------- Ecrã ----------

export default function Dashboard() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
        // Abre o ecrã certo ao tocar numa notificação
    usePushNavigation();

    // Regista o telemóvel para push depois de entrar
    useEffect(() => {
        if (user) registerDeviceForPush();
    }, [user?.id]);

    const role = user?.role;
    const staff = isParishStaff(role);
    const finance = canSeeFinance(role);

    const [dashboard, setDashboard] = useState<any>(null);
    const [latest, setLatest] = useState<AppNotification[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Grelha: 2 colunas no telemóvel, 3 em ecrãs médios, 4 em tablet
    const cols = width >= 900 ? 4 : width >= 600 ? 3 : 2;
    const tileWidth = `${100 / cols - 2}%` as const;

    const load = useCallback(async () => {
        if (!user) return;
        try {
            const [dash, notes] = await Promise.all([
                // Um membro não precisa dos números da paróquia
                staff ? getDashboard() : Promise.resolve(null),
                getNotifications().catch(() => []),
            ]);
            setDashboard(dash);
            setLatest(notes.slice(0, 3));
            setError(null);
        } catch {
            setError("Não foi possível carregar o painel. Puxe para baixo para tentar de novo.");
        } finally {
            setLoading(false);
        }
    }, [user, staff]);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await load();
        setRefreshing(false);
    };

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };
    const firstName = user?.first_name || user?.member?.full_name?.split(" ")[0] || "";
    const actions = ACTIONS.filter((a) => role && a.roles.includes(role));
    const showManageTip = canManageMembers(role);

    const summary = dashboard?.summary ?? {};
    const fin = dashboard?.finance ?? {};
    const goals: any[] = dashboard?.goals ?? [];
    const progress = dashboard?.parish_progress;

    return (
        <ScrollView
            style={styles.screen}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.gold} colors={[Colors.wine]} />
            }
        >
            {/* ---------- Cabeçalho ---------- */}
            <LinearGradient
                colors={[Colors.wine, "#2E0F2A", Colors.night]}
                style={[styles.hero, { paddingTop: insets.top + 16 }, finance && { paddingBottom: 84 }]}
            >
                <View style={styles.heroInner}>
                    <View style={styles.heroTop}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.date}>{todayLabel()}</Text>
                            <Text style={[styles.hello, titleFont]}>
                                {greeting()}
                                {firstName ? `, ${firstName}` : ""}
                            </Text>
                        </View>
                        <NotificationBell tone="light" />
                    </View>

                    {role ? (
                        <View style={styles.rolePill}>
                            <MaterialCommunityIcons name="cross" size={13} color={Colors.gold} />
                            <Text style={styles.roleText}>{ROLE_LABELS[role]}</Text>
                        </View>
                    ) : null}
                </View>
            </LinearGradient>

            <View style={styles.body}>
                {/* ---------- Saldo (finanças) ---------- */}
                {finance && (
                    <Pressable
                        onPress={() => router.push("/reports/financial")}
                        style={({ pressed }) => [styles.balance, pressed && { opacity: 0.95 }]}
                        accessibilityRole="button"
                        accessibilityLabel="Abrir relatório financeiro"
                    >
                        {loading ? (
                            <View style={{ gap: 10 }}>
                                <View style={[styles.skel, { width: "30%" }]} />
                                <View style={[styles.skel, { width: "60%", height: 26 }]} />
                            </View>
                        ) : (
                            <>
                                <View style={styles.balanceTop}>
                                    <Text style={styles.balanceLabel}>Saldo da paróquia</Text>
                                    <Ionicons name="chevron-forward" size={18} color="#B5A898" />
                                </View>
                                <Text
                                    style={[styles.balanceValue, Number(fin.balance) < 0 && { color: Colors.error }]}
                                    adjustsFontSizeToFit
                                    numberOfLines={1}
                                >
                                    {money(fin.balance)}
                                </Text>
                                <View style={styles.flowRow}>
                                    <View style={styles.flow}>
                                        <View style={[styles.flowIcon, { backgroundColor: "rgba(47,107,79,0.12)" }]}>
                                            <Ionicons name="arrow-down" size={14} color="#2F6B4F" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.flowLabel}>Receitas</Text>
                                            <Text style={[styles.flowValue, { color: "#2F6B4F" }]} numberOfLines={1}>
                                                {money(fin.income)}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.flowDivider} />
                                    <View style={styles.flow}>
                                        <View style={[styles.flowIcon, { backgroundColor: "rgba(179,38,30,0.10)" }]}>
                                            <Ionicons name="arrow-up" size={14} color={Colors.error} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.flowLabel}>Despesas</Text>
                                            <Text style={[styles.flowValue, { color: Colors.error }]} numberOfLines={1}>
                                                {money(fin.expenses)}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </>
                        )}
                    </Pressable>
                )}

                {error ? (
                    <View style={styles.errorBox}>
                        <Ionicons name="cloud-offline-outline" size={18} color={Colors.error} />
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : null}

                {/* ---------- A minha ficha (membro) ---------- */}
                {!staff && user && (
                    <>
                        <Section title="A minha ficha" />
                        {user.member ? (
                            <Pressable
                                onPress={() => router.push(`/members/${user.member!.id}`)}
                                style={({ pressed }) => [styles.card, styles.rowCard, pressed && styles.pressed]}
                            >
                                <View style={styles.circleIcon}>
                                    <Ionicons name="person-outline" size={22} color={Colors.wine} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.cardTitle}>{user.member.full_name}</Text>
                                    <Text style={styles.muted}>Código {user.member.member_code} · dados e sacramentos</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={20} color="#B5A898" />
                            </Pressable>
                        ) : (
                            <View style={styles.card}>
                                <Text style={styles.cardText}>A sua conta ainda não está ligada a uma ficha paroquial.</Text>
                                <Text style={styles.muted}>A secretaria pode fazer esta ligação.</Text>
                            </View>
                        )}
                    </>
                )}

                {/* ---------- Comunidade (staff) ---------- */}
                {staff && (
                    <>
                        <Section title="A comunidade" />
                        <View style={styles.grid}>
                            {[
                                { icon: "people-outline", label: "Membros", value: summary.members, route: "/members" },
                                { icon: "ribbon-outline", label: "Sacramentos", value: summary.sacraments, route: "/sacraments" },
                                { icon: "calendar-outline", label: "Eventos", value: summary.events, route: "/events" },
                                { icon: "people-circle-outline", label: "Grupos", value: summary.groups, route: "/groups" },
                            ].map((s) => (
                                <Pressable
                                    key={s.label}
                                    disabled={!s.route}
                                    onPress={() => s.route && router.push(s.route as any)}
                                    style={({ pressed }) => [styles.tile, { width: tileWidth }, pressed && styles.pressed]}
                                    accessibilityRole={s.route ? "button" : undefined}
                                    accessibilityLabel={`${s.label}: ${num(s.value)}`}
                                >
                                    <View style={styles.tileIcon}>
                                        <Ionicons name={s.icon as any} size={20} color={Colors.goldDark} />
                                    </View>
                                    {loading ? (
                                        <View style={[styles.skel, { width: "50%", height: 22, marginTop: 12 }]} />
                                    ) : (
                                        <Text style={[styles.tileValue, titleFont]}>{num(s.value)}</Text>
                                    )}
                                    <Text style={styles.tileLabel}>{s.label}</Text>
                                </Pressable>
                            ))}
                        </View>
                    </>
                )}

                {/* ---------- Avisos recentes (todos) ---------- */}
                <Section title="Avisos recentes" action="Ver todos" onAction={() => router.push("/notifications")} />
                <View style={styles.card}>
                    {latest.length === 0 ? (
                        <View style={styles.emptyRow}>
                            <Ionicons name="notifications-off-outline" size={20} color="#B5A898" />
                            <Text style={styles.muted}>Sem avisos por agora.</Text>
                        </View>
                    ) : (
                        latest.map((n, i) => (
                            <Pressable
                                key={n.id}
                                onPress={() => router.push("/notifications")}
                                style={[styles.noteRow, i === latest.length - 1 && { borderBottomWidth: 0 }]}
                            >
                                <View style={[styles.noteDot, n.read && { backgroundColor: "transparent" }]} />
                                <View style={{ flex: 1 }}>
                                    <Text style={[styles.noteTitle, !n.read && { fontWeight: "800" }]} numberOfLines={1}>
                                        {n.title}
                                    </Text>
                                    {n.body ? (
                                        <Text style={styles.muted} numberOfLines={1}>
                                            {n.body}
                                        </Text>
                                    ) : null}
                                </View>
                            </Pressable>
                        ))
                    )}
                </View>

                {/* ---------- Metas (finanças) ---------- */}
                {finance && goals.length > 0 && (
                    <>
                        <Section title="Metas financeiras" />
                        <View style={styles.card}>
                            {goals.map((g, i) => {
                                const pct = clampPct(g.progress);
                                return (
                                    <Pressable
                                        key={g.id}
                                        onPress={() => router.push(`/finance/goals/${g.id}`)}
                                        style={[styles.goal, i === goals.length - 1 && { borderBottomWidth: 0 }]}
                                    >
                                        <View style={styles.goalTop}>
                                            <Text style={styles.cardTitle} numberOfLines={1}>
                                                {g.title}
                                            </Text>
                                            <Text style={styles.goalPct}>{Math.round(pct)}%</Text>
                                        </View>
                                        <View style={styles.bar}>
                                            <View style={[styles.barFill, { width: `${pct}%` }]} />
                                        </View>
                                        <Text style={styles.muted}>
                                            {money(g.current_amount)} de {money(g.target_amount)}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </>
                )}

                {/* ---------- Progresso da paróquia ---------- */}
                {staff && progress && (
                    <>
                        <Section title="Progresso da paróquia" />
                        <View style={styles.card}>
                            <View style={styles.goalTop}>
                                <Text style={styles.cardTitle}>{progress.title}</Text>
                                <Text style={styles.goalPct}>{Math.round(clampPct(progress.percent))}%</Text>
                            </View>
                            <View style={[styles.bar, { height: 12 }]}>
                                <View style={[styles.barFill, { width: `${clampPct(progress.percent)}%`, backgroundColor: Colors.wine }]} />
                            </View>
                            <Text style={styles.muted}>
                                {num(progress.current)} de {num(progress.target)}
                            </Text>
                        </View>
                    </>
                )}

                {/* ---------- Ações rápidas ---------- */}
                {actions.length > 0 && (
                    <>
                        <Section title={showManageTip ? "Ações rápidas" : "Atalhos"} />
                        <View style={styles.grid}>
                            {actions.map((a) => (
                                <Pressable
                                    key={a.label}
                                    onPress={() => router.push(a.route as any)}
                                    style={({ pressed }) => [styles.action, { width: tileWidth }, pressed && styles.pressed]}
                                    accessibilityRole="button"
                                >
                                    <View style={styles.actionIcon}>
                                        <Ionicons name={a.icon} size={22} color={Colors.ivory} />
                                    </View>
                                    <Text style={styles.actionLabel}>{a.label}</Text>
                                </Pressable>
                            ))}
                             {/* Completa a última linha, para os cartões não se espalharem */}
                            {Array.from({ length: (cols - (actions.length % cols)) % cols }).map((_, i) => (
                                <View key={`vazio-${i}`} style={{ width: tileWidth }} />
                            ))}
                        </View>
                    </>
                )}
            </View>
        </ScrollView>
    );
}

function Section({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
    return (
        <View style={styles.sectionRow}>
            <Text style={styles.section}>{title}</Text>
            {action && onAction ? (
                <Pressable onPress={onAction} hitSlop={8}>
                    <Text style={styles.sectionAction}>{action}</Text>
                </Pressable>
            ) : null}
        </View>
    );
}

// ---------- Estilos ----------

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },

    hero: {
        paddingHorizontal: 20,
        paddingBottom: 28,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    heroInner: { width: "100%", maxWidth: 960, alignSelf: "center" },
    heroTop: { flexDirection: "row", alignItems: "center", gap: 12 },
    date: { color: "rgba(250,246,238,0.7)", fontSize: 14 },
    hello: { color: Colors.ivory, fontSize: 32, marginTop: 2 },
    rolePill: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "rgba(201,162,74,0.5)",
    },
    roleText: { color: Colors.ivory, fontSize: 13, fontWeight: "600" },

    body: { width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 20 },

    balance: {
        marginTop: -64,
        padding: 20,
        borderRadius: 22,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
        elevation: 6,
        shadowColor: Colors.night,
        shadowOpacity: 0.12,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 6 },
    },
    balanceTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    balanceLabel: { fontSize: 14, color: Colors.muted, fontWeight: "600" },
    balanceValue: { fontSize: 32, fontWeight: "800", color: Colors.ink, marginTop: 4, letterSpacing: -0.5 },
    flowRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 16,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: "#F1ECE4",
    },
    flow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
    flowDivider: { width: 1, height: 34, backgroundColor: "#F1ECE4", marginHorizontal: 12 },
    flowIcon: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
    flowLabel: { fontSize: 12, color: Colors.muted },
    flowValue: { fontSize: 15, fontWeight: "700" },

    sectionRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: 26, marginBottom: 10 },
    section: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginLeft: 4 },
    sectionAction: { fontSize: 14, fontWeight: "600", color: Colors.goldDark },

    card: {
        backgroundColor: Colors.white,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: 16,
        gap: 4,
    },
    rowCard: { flexDirection: "row", alignItems: "center", gap: 14 },
    pressed: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    circleIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(201,162,74,0.16)",
    },
    cardTitle: { flex: 1, fontSize: 15, fontWeight: "700", color: Colors.ink },
    cardText: { fontSize: 15, color: Colors.ink, lineHeight: 22 },
    muted: { fontSize: 13, color: Colors.muted },

    grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
    tile: {
        padding: 14,
        borderRadius: 18,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    tileIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(201,162,74,0.16)",
    },
    tileValue: { fontSize: 30, color: Colors.ink, marginTop: 8 },
    tileLabel: { fontSize: 13, color: Colors.muted, fontWeight: "600" },

    emptyRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
    noteRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#F1ECE4",
    },
    noteDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.gold },
    noteTitle: { fontSize: 15, fontWeight: "600", color: Colors.ink },

    goal: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F1ECE4", gap: 6 },
    goalTop: { flexDirection: "row", alignItems: "center", gap: 8 },
    goalPct: { fontSize: 14, fontWeight: "800", color: Colors.goldDark },
    bar: { height: 8, borderRadius: 6, backgroundColor: "#F1ECE4", overflow: "hidden", marginVertical: 4 },
    barFill: { height: "100%", borderRadius: 6, backgroundColor: Colors.gold },

    action: {
        alignItems: "center",
        paddingVertical: 16,
        paddingHorizontal: 8,
        borderRadius: 18,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
        gap: 10,
    },
    actionIcon: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.wine,
        borderWidth: 2,
        borderColor: Colors.gold,
    },
    actionLabel: { fontSize: 14, fontWeight: "600", color: Colors.ink, textAlign: "center" },

    skel: { height: 14, borderRadius: 7, backgroundColor: "#EFE7DA" },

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
});
