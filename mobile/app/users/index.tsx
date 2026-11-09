import { useCallback, useMemo, useState } from "react";
import {
    View,
    Text,
    FlatList,
    ScrollView,
    Pressable,
    Modal,
    Switch,
    RefreshControl,
    ActivityIndicator,
    StyleSheet,
} from "react-native";
import { Stack, router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import MemberAvatar from "../../components/members/MemberAvatar";
import ScreenHero from "../../components/layout/ScreenHero";
import { getUsers, updateUser } from "../../services/users";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import Colors, { fonts } from "../../theme/colors";
import { ROLE_LABELS, type UserRole } from "../../types/members";
import {
    ROLE_COLORS,
    ROLE_DESCRIPTIONS,
    ROLE_ORDER,
    type ManagedUser,
} from "../../types/users";

type RoleFilter = UserRole | "ALL";

const displayName = (u: ManagedUser) =>
    `${u.first_name ?? ""} ${u.last_name ?? ""}`.trim() || u.email;

export default function UsersScreen() {
    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user: me, loading: meLoading } = useCurrentUser();
    const isAdmin = me?.role === "ADMIN";

    const [users, setUsers] = useState<ManagedUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<RoleFilter>("ALL");
    const [selected, setSelected] = useState<ManagedUser | null>(null);

    const load = useCallback(async () => {
        try {
            setUsers(await getUsers());
            setError(null);
        } catch (err: any) {
            setError(
                err?.response?.status === 403
                    ? "Só administradores podem ver esta lista."
                    : "Não foi possível carregar os utilizadores. Puxe para baixo para tentar de novo."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            if (isAdmin) load();
        }, [isAdmin, load])
    );

    const counts = useMemo(() => {
        const c: Partial<Record<UserRole, number>> = {};
        users.forEach((u) => (c[u.role] = (c[u.role] ?? 0) + 1));
        return c;
    }, [users]);

    const visible = useMemo(
        () => (filter === "ALL" ? users : users.filter((u) => u.role === filter)),
        [users, filter]
    );

    const withoutMember = users.filter((u) => !u.member).length;
    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    const onSaved = (updated: ManagedUser) => {
        setUsers((list) => list.map((u) => (u.id === updated.id ? updated : u)));
        setSelected(null);
    };

    // ---------- Sem permissão ----------
    if (!meLoading && !isAdmin) {
        return (
            <View style={styles.screen}>
                <Stack.Screen options={{ headerShown: false }} />
                <ScreenHero title="Utilizadores" back showBell={false} />
                <View style={styles.center}>
                <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                <Text style={styles.blockedTitle}>Área de administração</Text>
                <Text style={styles.blockedText}>Só um administrador pode ver e alterar os papéis das contas.</Text>
                <Pressable style={styles.ghostBtn} onPress={() => router.back()}>
                    <Text style={styles.ghostBtnText}>Voltar</Text>
                </Pressable>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />

            <ScreenHero
                title="Utilizadores"
                subtitle={loading ? "A carregar…" : `${users.length} contas · ${withoutMember} sem ficha de membro`}
                back
                showBell={false}
            />

            <FlatList
                data={loading ? [] : visible}
                keyExtractor={(u) => String(u.id)}
                showsVerticalScrollIndicator={false}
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
                contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
                ListHeaderComponent={
                    <View style={{ paddingTop: 16 }}>

                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                            <Chip label={`Todos · ${users.length}`} selected={filter === "ALL"} onPress={() => setFilter("ALL")} />
                            {ROLE_ORDER.filter((r) => counts[r]).map((r) => (
                                <Chip
                                    key={r}
                                    label={`${ROLE_LABELS[r]} · ${counts[r]}`}
                                    selected={filter === r}
                                    onPress={() => setFilter(r)}
                                />
                            ))}
                        </ScrollView>

                        {error ? (
                            <View style={styles.errorBox}>
                                <Ionicons name="cloud-offline-outline" size={18} color={Colors.error} />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        ) : null}
                    </View>
                }
                ListEmptyComponent={
                    loading ? (
                        <ActivityIndicator style={{ marginTop: 40 }} size="large" color={Colors.wine} />
                    ) : (
                        <Text style={styles.empty}>Nenhuma conta com este papel.</Text>
                    )
                }
               renderItem={({ item }) => (
                    <UserRow
                        user={item}
                        isMe={item.id === me?.id}
                        onPress={() =>
                            (item as any).approval_status === "PENDING"
                                ? router.push("/users/requests")
                                : setSelected(item)
                        }
                    />
                )}
            />

            <RoleSheet
                user={selected}
                isMe={selected?.id === me?.id}
                onClose={() => setSelected(null)}
                onSaved={onSaved}
            />
        </View>
    );
}

// ---------- Linha da lista ----------

function UserRow({ user, isMe, onPress }: { user: ManagedUser; isMe: boolean; onPress: () => void }) {
    const color = ROLE_COLORS[user.role];
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed, !user.is_active && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel={`${displayName(user)}, ${ROLE_LABELS[user.role]}`}
        >
            <MemberAvatar id={user.id} firstName={user.first_name || user.email} lastName={user.last_name} size={46} />

            <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.name} numberOfLines={1}>
                    {displayName(user)}
                    {isMe ? <Text style={styles.me}>  (você)</Text> : null}
                </Text>
                <Text style={styles.email} numberOfLines={1}>{user.email}</Text>

                <View style={styles.metaRow}>
                    <View style={[styles.roleBadge, { backgroundColor: color.bg }]}>
                        <Text style={[styles.roleBadgeText, { color: color.fg }]}>{ROLE_LABELS[user.role]}</Text>
                    </View>
                    {user.member ? (
                        <Text style={styles.memberLink}>
                            <Ionicons name="link-outline" size={12} /> {user.member.member_code}
                        </Text>
                    ) : (
                        <Text style={styles.noMember}>Sem ficha de membro</Text>
                    )}
                    {(user as any).approval_status === "PENDING" ? (
                        <Text style={styles.pending}>Pedido pendente</Text>
                    ) : (user as any).approval_status === "REJECTED" ? (
                        <Text style={styles.inactive}>Pedido recusado</Text>
                    ) : !user.is_active ? (
                        <Text style={styles.inactive}>Conta desativada</Text>
                    ) : null}
                </View>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#B5A898" />
        </Pressable>
    );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <Pressable
            onPress={onPress}
            style={[styles.chip, selected && styles.chipSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected }}
        >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
        </Pressable>
    );
}

// ---------- Painel para mudar papel ----------

function RoleSheet({
    user,
    isMe,
    onClose,
    onSaved,
}: {
    user: ManagedUser | null;
    isMe: boolean;
    onClose: () => void;
    onSaved: (u: ManagedUser) => void;
}) {
    const insets = useSafeAreaInsets();
    const [role, setRole] = useState<UserRole | null>(null);
    const [active, setActive] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Repõe o estado sempre que abre para outra conta
    const [openedFor, setOpenedFor] = useState<number | null>(null);
    if (user && openedFor !== user.id) {
        setOpenedFor(user.id);
        setRole(user.role);
        setActive(user.is_active);
        setError(null);
    }
    if (!user && openedFor !== null) setOpenedFor(null);

    const changed = !!user && (role !== user.role || active !== user.is_active);

    const save = async () => {
        if (!user || !role) return;
        setSaving(true);
        setError(null);
        try {
            const updated = await updateUser(user.id, {
                ...(role !== user.role ? { role } : {}),
                ...(active !== user.is_active ? { is_active: active } : {}),
            });
            onSaved(updated);
        } catch (err: any) {
            const body = err?.response?.data;
            const first = body && typeof body === "object" ? Object.values(body)[0] : null;
            setError(
                first
                    ? String(Array.isArray(first) ? first[0] : first)
                    : "Não foi possível guardar. Verifique a ligação e tente de novo."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal visible={!!user} transparent animationType="slide" onRequestClose={onClose}>
            <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fechar" />
            {user && (
                <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
                    <View style={styles.handle} />
                    <Text style={styles.sheetTitle}>{displayName(user)}</Text>
                    <Text style={styles.sheetSub}>{user.email}</Text>

                    {isMe && (
                        <View style={styles.notice}>
                            <Ionicons name="information-circle-outline" size={18} color={Colors.goldDark} />
                            <Text style={styles.noticeText}>
                                Não pode mudar o seu próprio papel. Peça a outro administrador.
                            </Text>
                        </View>
                    )}

                    <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
                        {ROLE_ORDER.map((r) => {
                            const sel = role === r;
                            return (
                                <Pressable
                                    key={r}
                                    disabled={isMe}
                                    onPress={() => setRole(r)}
                                    style={[styles.option, sel && styles.optionSelected, isMe && !sel && { opacity: 0.45 }]}
                                    accessibilityRole="radio"
                                    accessibilityState={{ selected: sel, disabled: isMe }}
                                >
                                    <Ionicons
                                        name={sel ? "radio-button-on" : "radio-button-off"}
                                        size={22}
                                        color={sel ? Colors.wine : "#B5A898"}
                                    />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.optionTitle}>{ROLE_LABELS[r]}</Text>
                                        <Text style={styles.optionText}>{ROLE_DESCRIPTIONS[r]}</Text>
                                    </View>
                                </Pressable>
                            );
                        })}
                    </ScrollView>

                    {!isMe && (
                        <View style={styles.switchRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.optionTitle}>Conta ativa</Text>
                                <Text style={styles.optionText}>
                                    {active ? "Pode entrar na app." : "Não consegue entrar na app."}
                                </Text>
                            </View>
                            <Switch
                                value={active}
                                onValueChange={setActive}
                                trackColor={{ false: Colors.line, true: Colors.gold }}
                                thumbColor={active ? Colors.wine : "#f4f3f4"}
                            />
                        </View>
                    )}

                    {error ? <Text style={styles.sheetError}>{error}</Text> : null}

                    <Pressable
                        onPress={changed ? save : onClose}
                        disabled={saving}
                        style={({ pressed }) => [styles.saveBtn, !changed && styles.saveBtnGhost, pressed && { opacity: 0.9 }]}
                    >
                        {saving ? (
                            <ActivityIndicator color={Colors.ivory} />
                        ) : (
                            <Text style={[styles.saveText, !changed && { color: Colors.ink }]}>
                                {changed ? "Guardar alterações" : "Fechar"}
                            </Text>
                        )}
                    </Pressable>
                </View>
            )}
        </Modal>
    );
}

// ---------- Estilos ----------

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, backgroundColor: Colors.ivory },
    content: { width: "100%", maxWidth: 820, alignSelf: "center", paddingHorizontal: 20 },

    titleRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 12, marginBottom: 16 },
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
    title: { fontSize: 32, color: Colors.ink },
    subtitle: { fontSize: 14, color: Colors.muted },

    chips: { gap: 8, paddingBottom: 14 },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.line,
        backgroundColor: Colors.white,
    },
    chipSelected: { backgroundColor: Colors.wine, borderColor: Colors.wine },
    chipText: { fontSize: 14, fontWeight: "600", color: Colors.muted },
    chipTextSelected: { color: Colors.ivory },

    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        padding: 12,
        marginBottom: 12,
        borderRadius: 12,
        backgroundColor: "#FBEAEA",
    },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },
    empty: { textAlign: "center", color: Colors.muted, marginTop: 40, fontSize: 15 },

    row: {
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
    rowPressed: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    name: { fontSize: 16, fontWeight: "700", color: Colors.ink },
    me: { fontSize: 13, fontWeight: "600", color: Colors.goldDark },
    email: { fontSize: 13, color: Colors.muted, marginTop: 1 },
    metaRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 8 },
    roleBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
    roleBadgeText: { fontSize: 12, fontWeight: "700" },
    memberLink: { fontSize: 12, fontWeight: "700", color: Colors.goldDark },
    noMember: { fontSize: 12, color: "#B5A898" },
    inactive: { fontSize: 12, fontWeight: "600", color: Colors.error },

    blockedTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink, marginTop: 14 },
    blockedText: { fontSize: 14, color: Colors.muted, marginTop: 6, textAlign: "center", maxWidth: 300 },
    ghostBtn: {
        marginTop: 20,
        height: 46,
        paddingHorizontal: 20,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.line,
        alignItems: "center",
        justifyContent: "center",
    },
    ghostBtnText: { color: Colors.ink, fontWeight: "600", fontSize: 15 },

    backdrop: { flex: 1, backgroundColor: "rgba(30,16,48,0.45)" },
    sheet: {
        backgroundColor: Colors.ivory,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 20,
        paddingTop: 10,
        width: "100%",
        maxWidth: 620,
        alignSelf: "center",
    },
    handle: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: Colors.line, marginBottom: 14 },
    sheetTitle: { fontSize: 20, fontWeight: "700", color: Colors.ink },
    sheetSub: { fontSize: 14, color: Colors.muted, marginBottom: 14 },
    notice: {
        flexDirection: "row",
        gap: 8,
        alignItems: "center",
        padding: 12,
        borderRadius: 12,
        backgroundColor: "rgba(201,162,74,0.16)",
        marginBottom: 12,
    },
    noticeText: { flex: 1, fontSize: 14, color: Colors.ink },
    option: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 12,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: "transparent",
        marginBottom: 6,
    },
    optionSelected: { borderColor: Colors.gold, backgroundColor: Colors.white },
    optionTitle: { fontSize: 15, fontWeight: "700", color: Colors.ink },
    optionText: { fontSize: 13, color: Colors.muted, marginTop: 1 },
    switchRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: Colors.line,
        marginTop: 6,
    },
    sheetError: { color: Colors.error, fontSize: 14, marginTop: 6, textAlign: "center" },
    saveBtn: {
        height: 54,
        marginTop: 12,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
    },
    saveBtnGhost: { backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.line, borderBottomWidth: 1.5 },
    saveText: { color: Colors.ivory, fontSize: 16, fontWeight: "700" },
    pending: { fontSize: 12, fontWeight: "700", color: Colors.goldDark }
});