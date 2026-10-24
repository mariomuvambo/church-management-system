import { useCallback, useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    Pressable,
    Modal,
    ScrollView,
    Alert,
    ActivityIndicator,
    RefreshControl,
    TextInput,
    StyleSheet,
} from "react-native";
import { Stack, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHero from "../../components/layout/ScreenHero";
import MemberPicker, { type PickedMember } from "../../components/members/MemberPicker";
import { apiErrors, FormBanner, SubmitButton } from "../../components/forms/FormKit";
import {
    approveRequest,
    getAccessRequests,
    rejectRequest,
    type AccessRequest,
    type ApprovalStatus,
} from "../../services/accessRequests";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { ROLE_LABELS, type UserRole } from "../../types/members";
import { ROLE_DESCRIPTIONS, ROLE_ORDER } from "../../types/users";
import { formatDate } from "../../utils/format";
import Colors from "../../theme/colors";

const TABS: { key: ApprovalStatus; label: string }[] = [
    { key: "PENDING", label: "Pendentes" },
    { key: "APPROVED", label: "Aprovados" },
    { key: "REJECTED", label: "Recusados" },
];

export default function AccessRequestsScreen() {
    const insets = useSafeAreaInsets();
    const { user, loading: userLoading } = useCurrentUser();
    const isAdmin = user?.role === "ADMIN";

    const [tab, setTab] = useState<ApprovalStatus>("PENDING");
    const [items, setItems] = useState<AccessRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [approving, setApproving] = useState<AccessRequest | null>(null);

    const load = useCallback(async () => {
        if (!isAdmin) return setLoading(false);
        try {
            setItems(await getAccessRequests(tab));
            setError(null);
        } catch {
            setError("Não foi possível carregar os pedidos.");
        } finally {
            setLoading(false);
        }
    }, [isAdmin, tab]);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const reject = (r: AccessRequest) => {
        // O Alert.prompt só existe no iOS: no Android pede confirmação, e o motivo fica em branco
        Alert.alert(
            "Recusar pedido?",
            `${r.full_name} (${r.email}) não vai ter acesso à app, e recebe um email a avisar.`,
            [
                { text: "Voltar", style: "cancel" },
                {
                    text: "Recusar",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await rejectRequest(r.id, "");
                            setItems((list) => list.filter((x) => x.id !== r.id));
                        } catch (err: any) {
                            Alert.alert("Não foi possível", err?.response?.data?.detail ?? "Tente de novo.");
                        }
                    },
                },
            ]
        );
    };

    if (!userLoading && !isAdmin) {
        return (
            <View style={styles.screen}>
                <Stack.Screen options={{ headerShown: false }} />
                <ScreenHero title="Pedidos de acesso" back showBell={false} />
                <View style={styles.center}>
                    <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                    <Text style={styles.muted}>Só os administradores aprovam pedidos de acesso.</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero title="Pedidos de acesso" subtitle="Pessoas que criaram conta na app" back showBell={false} />

            <FlatList
                data={loading ? [] : items}
                keyExtractor={(r) => String(r.id)}
                contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={Colors.gold} colors={[Colors.wine]} />}
                ListHeaderComponent={
                    <View>
                        <View style={styles.segmented}>
                            {TABS.map((t) => {
                                const sel = tab === t.key;
                                return (
                                    <Pressable
                                        key={t.key}
                                        onPress={() => { if (!sel) { setLoading(true); setTab(t.key); } }}
                                        style={[styles.segment, sel && styles.segmentOn]}
                                        accessibilityRole="tab"
                                        accessibilityState={{ selected: sel }}
                                    >
                                        <Text style={[styles.segmentText, sel && styles.segmentTextOn]}>{t.label}</Text>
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
                }
                renderItem={({ item: r }) => (
                    <View style={styles.card}>
                        <View style={styles.cardTop}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{(r.first_name[0] ?? "?").toUpperCase()}</Text>
                            </View>
                            <View style={{ flex: 1, minWidth: 0 }}>
                                <Text style={styles.name} numberOfLines={1}>{r.full_name}</Text>
                                <Text style={styles.email} numberOfLines={1}>{r.email}</Text>
                            </View>
                            <View style={styles.provider}>
                                <Ionicons name={r.auth_provider === "GOOGLE" ? "logo-google" : "mail-outline"} size={14} color={Colors.muted} />
                            </View>
                        </View>

                        <Text style={styles.meta}>
                            Pedido a {formatDate(r.date_joined)}
                            {r.signup_phone ? ` · ${r.signup_phone}` : ""}
                        </Text>
                        {r.signup_note ? <Text style={styles.note}>“{r.signup_note}”</Text> : null}
                        {r.approval_status === "REJECTED" && r.rejection_reason ? (
                            <Text style={styles.reason}>Motivo: {r.rejection_reason}</Text>
                        ) : null}

                        {r.matching_members.length > 0 && r.approval_status === "PENDING" ? (
                            <View style={styles.match}>
                                <Ionicons name="link-outline" size={14} color={Colors.goldDark} />
                                <Text style={styles.matchText}>
                                    Pode ser: {r.matching_members.map((m) => `${m.full_name} (${m.member_code})`).join(", ")}
                                </Text>
                            </View>
                        ) : null}

                        {r.approval_status === "PENDING" && (
                            <View style={styles.actions}>
                                <Pressable style={styles.rejectBtn} onPress={() => reject(r)}>
                                    <Ionicons name="close" size={18} color={Colors.error} />
                                    <Text style={styles.rejectText}>Recusar</Text>
                                </Pressable>
                                <Pressable style={styles.approveBtn} onPress={() => setApproving(r)}>
                                    <Ionicons name="checkmark" size={18} color={Colors.ivory} />
                                    <Text style={styles.approveText}>Aprovar</Text>
                                </Pressable>
                            </View>
                        )}
                    </View>
                )}
                ListEmptyComponent={
                    loading ? (
                        <ActivityIndicator style={{ marginTop: 40 }} size="large" color={Colors.wine} />
                    ) : (
                        <View style={styles.empty}>
                            <Ionicons name={tab === "PENDING" ? "checkmark-done-circle-outline" : "file-tray-outline"} size={40} color={Colors.goldDark} />
                            <Text style={styles.emptyTitle}>
                                {tab === "PENDING" ? "Nenhum pedido à espera" : tab === "APPROVED" ? "Ainda não aprovou pedidos" : "Nenhum pedido recusado"}
                            </Text>
                            {tab === "PENDING" ? (
                                <Text style={styles.muted}>Quando alguém criar conta na app, aparece aqui, e recebe um aviso no sino.</Text>
                            ) : null}
                        </View>
                    )
                }
            />

            <ApproveSheet
                request={approving}
                onClose={() => setApproving(null)}
                onApproved={(id) => {
                    setItems((list) => list.filter((x) => x.id !== id));
                    setApproving(null);
                }}
            />
        </View>
    );
}

// ============================================================
// Painel de aprovação: papel + ficha de membro
// ============================================================

type MemberChoice = "new" | "existing" | "none";

function ApproveSheet({
    request,
    onClose,
    onApproved,
}: {
    request: AccessRequest | null;
    onClose: () => void;
    onApproved: (id: number) => void;
}) {
    const insets = useSafeAreaInsets();
    const [role, setRole] = useState<UserRole>("MEMBRO");
    const [choice, setChoice] = useState<MemberChoice>("new");
    const [gender, setGender] = useState<"M" | "F" | null>(null);
    const [member, setMember] = useState<PickedMember | null>(null);
    const [errors, setErrors] = useState<Partial<Record<"role" | "member" | "gender" | "general", string>>>({});
    const [saving, setSaving] = useState(false);

    // Ao abrir: se houver uma ficha parecida, sugere ligar a ela
    useEffect(() => {
        if (!request) return;
        setRole("MEMBRO");
        setGender(null);
        setErrors({});
        const match = request.matching_members[0];
        if (match) {
            setChoice("existing");
            setMember({ id: match.id, full_name: match.full_name, member_code: match.member_code });
        } else {
            setChoice("new");
            setMember(null);
        }
    }, [request]);

    if (!request) return null;

    const submit = async () => {
        if (choice === "new" && !gender) return setErrors({ gender: "Indique o sexo para criar a ficha." });
        if (choice === "existing" && !member) return setErrors({ member: "Escolha a ficha de membro." });

        setSaving(true);
        setErrors({});
        try {
            await approveRequest(request.id, {
                role,
                create_member: choice === "new",
                gender: choice === "new" ? gender! : undefined,
                member: choice === "existing" ? member!.id : null,
            });
            onApproved(request.id);
        } catch (err) {
            setErrors(apiErrors(err, ["role", "member", "gender"]));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal visible transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.backdrop}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fechar" />
                <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
                    <View style={styles.handle} />
                    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                        <Text style={styles.sheetTitle}>Aprovar {request.first_name}</Text>
                        <Text style={styles.sheetSub}>{request.email}</Text>

                        <FormBanner message={errors.general} />

                        {/* ---------- Papel ---------- */}
                        <Text style={styles.label}>Papel na app</Text>
                        <View style={{ gap: 8 }}>
                            {ROLE_ORDER.map((r) => {
                                const sel = role === r;
                                return (
                                    <Pressable
                                        key={r}
                                        onPress={() => setRole(r)}
                                        style={[styles.roleRow, sel && styles.roleRowOn]}
                                        accessibilityRole="radio"
                                        accessibilityState={{ selected: sel }}
                                    >
                                        <Ionicons name={sel ? "radio-button-on" : "radio-button-off"} size={20} color={sel ? Colors.wine : Colors.muted} />
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.roleName, sel && { color: Colors.wine }]}>{ROLE_LABELS[r]}</Text>
                                            <Text style={styles.roleDesc} numberOfLines={2}>{ROLE_DESCRIPTIONS[r]}</Text>
                                        </View>
                                    </Pressable>
                                );
                            })}
                        </View>
                        {errors.role ? <Text style={styles.error}>{errors.role}</Text> : null}

                        {/* ---------- Ficha de membro ---------- */}
                        <Text style={[styles.label, { marginTop: 20 }]}>Ficha de membro</Text>
                        <View style={styles.choices}>
                            <Choice label="Criar nova" selected={choice === "new"} onPress={() => setChoice("new")} />
                            <Choice label="Ligar a existente" selected={choice === "existing"} onPress={() => setChoice("existing")} />
                            <Choice label="Nenhuma" selected={choice === "none"} onPress={() => setChoice("none")} />
                        </View>

                        {choice === "new" && (
                            <View style={{ marginTop: 10 }}>
                                <Text style={styles.hint}>Cria a ficha com o nome, o email e o telefone do pedido.</Text>
                                <View style={[styles.choices, { marginTop: 8 }]}>
                                    <Choice label="Masculino" selected={gender === "M"} onPress={() => setGender("M")} />
                                    <Choice label="Feminino" selected={gender === "F"} onPress={() => setGender("F")} />
                                </View>
                                {errors.gender ? <Text style={styles.error}>{errors.gender}</Text> : null}
                            </View>
                        )}

                        {choice === "existing" && (
                            <View style={{ marginTop: 10 }}>
                                <MemberPicker value={member} onChange={setMember} hasError={!!errors.member} />
                                {errors.member ? <Text style={styles.error}>{errors.member}</Text> : null}
                            </View>
                        )}

                        {choice === "none" && (
                            <Text style={[styles.hint, { marginTop: 10 }]}>
                                Sem ficha, a pessoa entra na app, mas não vê sacramentos, contribuições nem certidões.
                            </Text>
                        )}

                        <SubmitButton label={`Aprovar como ${ROLE_LABELS[role]}`} onPress={submit} loading={saving} />
                        <Pressable onPress={onClose} style={styles.cancel}>
                            <Text style={styles.cancelText}>Cancelar</Text>
                        </Pressable>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <Pressable onPress={onPress} style={[styles.choice, selected && styles.choiceOn]} accessibilityRole="radio" accessibilityState={{ selected }}>
            <Text style={[styles.choiceText, selected && styles.choiceTextOn]}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
    muted: { fontSize: 14, color: Colors.muted, textAlign: "center", maxWidth: 300, lineHeight: 20 },
    content: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: 20, paddingTop: 16, flexGrow: 1 },

    segmented: { flexDirection: "row", padding: 4, borderRadius: 14, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line, marginBottom: 14 },
    segment: { flex: 1, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" },
    segmentOn: { backgroundColor: Colors.wine },
    segmentText: { fontSize: 14, fontWeight: "700", color: Colors.muted },
    segmentTextOn: { color: Colors.ivory },

    card: { padding: 16, marginBottom: 12, borderRadius: 18, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line, gap: 8 },
    cardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.wine, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: Colors.gold },
    avatarText: { color: Colors.ivory, fontWeight: "800", fontSize: 18 },
    name: { fontSize: 16, fontWeight: "700", color: Colors.ink },
    email: { fontSize: 13, color: Colors.muted },
    provider: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#F1ECE4", alignItems: "center", justifyContent: "center" },
    meta: { fontSize: 12, color: Colors.muted },
    note: { fontSize: 14, color: Colors.ink, fontStyle: "italic", lineHeight: 19 },
    reason: { fontSize: 13, color: Colors.error },
    match: { flexDirection: "row", gap: 6, padding: 10, borderRadius: 10, backgroundColor: "rgba(201,162,74,0.12)" },
    matchText: { flex: 1, fontSize: 13, color: Colors.ink, lineHeight: 18 },
    actions: { flexDirection: "row", gap: 10, marginTop: 4 },
    rejectBtn: { flex: 1, flexDirection: "row", gap: 6, height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "#E8C4C1", backgroundColor: "#FDF5F4" },
    rejectText: { color: Colors.error, fontWeight: "700", fontSize: 15 },
    approveBtn: { flex: 1.4, flexDirection: "row", gap: 6, height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: Colors.wine, borderBottomWidth: 3, borderBottomColor: Colors.gold },
    approveText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },

    errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginBottom: 12, borderRadius: 12, backgroundColor: "#FBEAEA" },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },
    empty: { alignItems: "center", paddingTop: 48, gap: 8 },
    emptyTitle: { fontSize: 17, fontWeight: "700", color: Colors.ink, textAlign: "center" },

    backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(30,16,48,0.45)" },
    sheet: { maxHeight: "90%", backgroundColor: Colors.ivory, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 10 },
    handle: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: Colors.line, marginBottom: 14 },
    sheetTitle: { fontSize: 20, fontWeight: "800", color: Colors.ink },
    sheetSub: { fontSize: 14, color: Colors.muted, marginTop: 2, marginBottom: 6 },
    label: { fontSize: 14, fontWeight: "700", color: Colors.wine, marginTop: 14, marginBottom: 8 },
    hint: { fontSize: 13, color: Colors.muted, lineHeight: 18 },
    error: { fontSize: 13, color: Colors.error, marginTop: 6 },
    roleRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.line, backgroundColor: Colors.white },
    roleRowOn: { borderColor: Colors.wine, backgroundColor: "rgba(74,14,28,0.05)" },
    roleName: { fontSize: 15, fontWeight: "700", color: Colors.ink },
    roleDesc: { fontSize: 12, color: Colors.muted, marginTop: 1 },
    choices: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    choice: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.white },
    choiceOn: { backgroundColor: Colors.wine, borderColor: Colors.wine },
    choiceText: { fontSize: 14, fontWeight: "600", color: Colors.muted },
    choiceTextOn: { color: Colors.ivory },
    cancel: { alignItems: "center", paddingVertical: 14 },
    cancelText: { fontSize: 15, fontWeight: "600", color: Colors.muted },
});