import { useCallback, useState } from "react";
import MemberAccessCard from "../../components/members/MemberAccessCard";
import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    Alert,
    Linking,
    StyleSheet,
    useWindowDimensions,
} from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import MemberAvatar from "../../components/members/MemberAvatar";
import { deleteMember, getMember, getMemberSacraments } from "../../services/members";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers } from "../../utils/permissions";
import { calcAge, formatDate, whatsappUrl } from "../../utils/format";
import Colors, { fonts } from "../../theme/colors";
import {
    GENDER_LABELS,
    MARITAL_STATUS_LABELS,
    ROLE_LABELS,
    type Member,
} from "../../types/members";

import SacramentCard from "../../components/cards/SacramentCard";

type Sacrament = {
    id?: number;
    sacrament_type: string;
    date?: string | null;
    [key: string]: unknown;
};

// Ajuste as chaves aos valores reais do seu modelo de sacramentos
export default function MemberDetails() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const memberId = Number(id);

    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const isWide = width >= 768;

    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
    const canManage = canManageMembers(user?.role);

    const [member, setMember] = useState<Member | null>(null);
    const [sacraments, setSacraments] = useState<Sacrament[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const load = useCallback(async () => {
        setError(null);
        // Carrega em paralelo; se os sacramentos falharem, o perfil aparece na mesma
        const [memberRes, sacRes] = await Promise.allSettled([
            getMember(memberId),
            getMemberSacraments(memberId),
        ]);

        if (memberRes.status === "fulfilled") {
            setMember(memberRes.value);
        } else {
            setError("Não foi possível abrir este membro.");
        }

        if (sacRes.status === "fulfilled") {
            const data = sacRes.value;
            setSacraments(Array.isArray(data) ? data : data?.results ?? []);
        }

        setLoading(false);
    }, [memberId]);

    // Recarrega ao voltar do ecrã de edição
    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const confirmDelete = () => {
        if (!member) return;
        Alert.alert(
            "Eliminar membro",
            `${member.full_name} e o seu histórico deixarão de aparecer na paróquia. Esta ação não pode ser desfeita.`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: async () => {
                        setDeleting(true);
                        try {
                            await deleteMember(memberId);
                            router.back();
                        } catch {
                            setDeleting(false);
                            Alert.alert("Não foi eliminado", "O servidor recusou o pedido. Verifique a ligação e tente de novo.");
                        }
                    },
                },
            ]
        );
    };

    const openUrl = (url: string) =>
        Linking.openURL(url).catch(() =>
            Alert.alert("Não foi possível abrir", "Nenhuma aplicação disponível para esta ação.")
        );

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    // ---------- Estados de carregamento e erro ----------
    if (loading) {
        return (
            <View style={styles.center}>
                <Stack.Screen options={{ headerShown: false }} />
                <ActivityIndicator size="large" color={Colors.wine} />
            </View>
        );
    }

    if (error || !member) {
        return (
            <View style={[styles.center, { padding: 32 }]}>
                <Stack.Screen options={{ headerShown: false }} />
                <Ionicons name="person-remove-outline" size={40} color={Colors.muted} />
                <Text style={styles.errorTitle}>{error ?? "Membro não encontrado."}</Text>
                <Text style={styles.errorText}>Pode ter sido eliminado, ou a ligação ao servidor falhou.</Text>
                <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
                    <Pressable style={styles.ghostBtn} onPress={() => router.back()}>
                        <Text style={styles.ghostBtnText}>Voltar</Text>
                    </Pressable>
                    <Pressable style={styles.primaryBtn} onPress={() => { setLoading(true); load(); }}>
                        <Text style={styles.primaryBtnText}>Tentar de novo</Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    const age = calcAge(member.birth_date);
    const wa = whatsappUrl(member.phone);

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
            >
                {/* ---------- Cabeçalho ---------- */}
                <LinearGradient
                    colors={[Colors.wine, "#2E0F2A", Colors.night]}
                    style={[styles.hero, { paddingTop: insets.top + 8 }]}
                >
                    <View style={styles.topBar}>
                        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8} accessibilityLabel="Voltar">
                            <Ionicons name="chevron-back" size={22} color={Colors.ivory} />
                        </Pressable>
                        {canManage && (
                            <Pressable
                                onPress={() => router.push(`/members/edit/${member.id}`)}
                                style={styles.iconBtn}
                                hitSlop={8}
                                accessibilityLabel="Editar membro"
                            >
                                <Ionicons name="create-outline" size={20} color={Colors.ivory} />
                            </Pressable>
                        )}
                    </View>

                    <View style={styles.heroBody}>
                        <MemberAvatar
                            id={member.id}
                            firstName={member.first_name}
                            lastName={member.last_name}
                            size={92}
                            ring
                        />
                        <Text style={[styles.name, titleFont]}>{member.full_name}</Text>

                        <View style={styles.pills}>
                            <View style={styles.codePill}>
                                <Text style={styles.codePillText}>{member.member_code}</Text>
                            </View>
                            <View style={[styles.statusPill, !member.active && styles.statusPillOff]}>
                                <View style={[styles.dot, { backgroundColor: member.active ? "#6FCF97" : "#B5A898" }]} />
                                <Text style={styles.statusText}>{member.active ? "Ativo" : "Inativo"}</Text>
                            </View>
                            {member.user_role && (
                                <View style={styles.rolePill}>
                                    <Ionicons name="key-outline" size={12} color={Colors.gold} />
                                    <Text style={styles.roleText}>{ROLE_LABELS[member.user_role]}</Text>
                                </View>
                            )}
                        </View>
                    </View>
                </LinearGradient>

                <View style={styles.body}>
                    {/* ---------- Contacto rápido ---------- */}
                    {(member.phone || member.email) && (
                        <View style={styles.quickRow}>
                            {member.phone && (
                                <QuickAction icon="call" label="Ligar" onPress={() => openUrl(`tel:${member.phone}`)} />
                            )}
                            {wa && (
                                <QuickAction icon="logo-whatsapp" label="WhatsApp" onPress={() => openUrl(wa)} />
                            )}
                            {member.email && (
                                <QuickAction icon="mail" label="Email" onPress={() => openUrl(`mailto:${member.email}`)} />
                            )}
                        </View>
                    )}

                    {/* ---------- Informação ---------- */}
                    <View style={[styles.grid, isWide && styles.gridWide]}>
                        <Section title="Contactos" wide={isWide}>
                            <InfoRow icon="call-outline" label="Telefone" value={member.phone} />
                            <InfoRow icon="mail-outline" label="Email" value={member.email} />
                            <InfoRow icon="location-outline" label="Morada" value={member.address} last />
                        </Section>

                        <Section title="Dados pessoais" wide={isWide}>
                            <InfoRow icon="person-outline" label="Género" value={GENDER_LABELS[member.gender]} />
                            <InfoRow
                                icon="calendar-outline"
                                label="Nascimento"
                                value={member.birth_date ? `${formatDate(member.birth_date)}${age !== null ? ` · ${age} anos` : ""}` : null}
                            />
                            <InfoRow icon="heart-outline" label="Estado civil" value={MARITAL_STATUS_LABELS[member.marital_status]} />
                            <InfoRow icon="briefcase-outline" label="Profissão" value={member.profession} last />
                        </Section>

                        <Section title="Na paróquia" wide={isWide}>
                            <InfoRow icon="home-outline" label="Família" value={member.family_name} />
                            <InfoRow icon="time-outline" label="Registado em" value={formatDate(member.created_at)} />
                            <InfoRow
                                icon="phone-portrait-outline"
                                label="Acesso à app"
                                value={member.user_email ?? "Sem conta"}
                                last
                            />
                        </Section>

                        <Section title="Acesso à app" wide={isWide}>
                            <MemberAccessCard member={member} canInvite={canManage} onChanged={load} />
                        </Section>

                        {/* ---------- Sacramentos ---------- */}
                                              <Section title="Sacramentos" wide={isWide}>
                            {sacraments.length === 0 ? (
                                <Text style={styles.muted}>Nenhum sacramento registado.</Text>
                            ) : (
                                <View style={{ paddingTop: 12 }}>
                                    {sacraments.map((s: any) => (
                                        <SacramentCard key={s.id} sacrament={s} hideMember />
                                    ))}
                                </View>
                            )}
                            {canManage && (
                                <Pressable
                                    onPress={() =>
                                        router.push({
                                            pathname: "/sacraments/create",
                                            params: { member: member.id, name: member.full_name, code: member.member_code },
                                        })
                                    }
                                    style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 14 }}
                                >
                                    <Ionicons name="add-circle-outline" size={20} color={Colors.wine} />
                                    <Text style={{ color: Colors.wine, fontWeight: "700" }}>Registar sacramento</Text>
                                </Pressable>
                            )}
                        </Section>
                    </View>

                    {member.notes ? (
                        <Section title="Notas">
                            <Text style={styles.notes}>{member.notes}</Text>
                        </Section>
                    ) : null}

                    {/* ---------- Ações ---------- */}

                                        {/* ---------- Ações ---------- */}
                    {canManage && (
                        <View style={styles.actions}>
                            <View style={styles.actionsRow}>
                                <Pressable
                                    style={({ pressed }) => [styles.primaryBtn, styles.actionBtn, { flex: 1 }, pressed && { opacity: 0.9 }]}
                                    onPress={() => router.push(`/members/edit/${member.id}`)}
                                >
                                    <Ionicons name="create-outline" size={18} color={Colors.ivory} />
                                    <Text style={styles.primaryBtnText}>Editar dados</Text>
                                </Pressable>

                                <Pressable
                                    style={({ pressed }) => [styles.outlineBtn, styles.actionBtn, { flex: 1 }, pressed && { opacity: 0.9 }]}
                                    onPress={() =>
                                        router.push({
                                            pathname: "/certificates",
                                            params: { member: member.id, name: member.full_name, code: member.member_code },
                                        })
                                    }
                                >
                                    <Ionicons name="shield-checkmark-outline" size={18} color={Colors.wine} />
                                    <Text style={styles.outlineBtnText}>Certidões</Text>
                                </Pressable>
                            </View>

                            <Pressable
                                style={({ pressed }) => [styles.dangerBtn, styles.actionBtn, pressed && { opacity: 0.8 }]}
                                onPress={confirmDelete}
                                disabled={deleting}
                            >
                                {deleting ? (
                                    <ActivityIndicator color={Colors.error} />
                                ) : (
                                    <>
                                        <Ionicons name="trash-outline" size={18} color={Colors.error} />
                                        <Text style={styles.dangerBtnText}>Eliminar membro</Text>
                                    </>
                                )}
                            </Pressable>
                        </View>
                    )}

                          
            </ScrollView>
        </View>
    );
}

// ---------- Componentes locais ----------

function Section({ title, children, wide }: { title: string; children: React.ReactNode; wide?: boolean }) {
    return (
        <View style={[styles.section, wide && styles.sectionWide]}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.sectionCard}>{children}</View>
        </View>
    );
}

function InfoRow({
    icon,
    label,
    value,
    last,
}: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value?: string | null;
    last?: boolean;
}) {
    return (
        <View style={[styles.infoRow, last && { borderBottomWidth: 0 }]}>
            <Ionicons name={icon} size={18} color={Colors.muted} />
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={[styles.infoValue, !value && styles.infoEmpty]} numberOfLines={3}>
                {value || "—"}
            </Text>
        </View>
    );
}

function QuickAction({
    icon,
    label,
    onPress,
}: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress: () => void;
}) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.quick, pressed && { backgroundColor: "#FFFDF8", borderColor: Colors.gold }]}
            accessibilityRole="button"
        >
            <Ionicons name={icon} size={20} color={Colors.wine} />
            <Text style={styles.quickText}>{label}</Text>
        </Pressable>
    );
}

// ---------- Estilos ----------

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: Colors.ivory },

    hero: {
        paddingHorizontal: 20,
        paddingBottom: 32,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    iconBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(250,246,238,0.12)",
    },
    heroBody: { alignItems: "center", marginTop: 8 },
    name: { fontSize: 32, color: Colors.ivory, textAlign: "center", marginTop: 14 },
    pills: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 12 },
    codePill: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        backgroundColor: "rgba(201,162,74,0.22)",
    },
    codePillText: { color: Colors.gold, fontWeight: "700", fontSize: 13, letterSpacing: 0.5 },
    statusPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        backgroundColor: "rgba(111,207,151,0.16)",
    },
    statusPillOff: { backgroundColor: "rgba(250,246,238,0.12)" },
    dot: { width: 7, height: 7, borderRadius: 4 },
    statusText: { color: Colors.ivory, fontSize: 13, fontWeight: "600" },
    rolePill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "rgba(201,162,74,0.5)",
    },
    roleText: { color: Colors.ivory, fontSize: 13, fontWeight: "600" },

    body: {
        width: "100%",
        maxWidth: 820,
        alignSelf: "center",
        paddingHorizontal: 20,
    },

    quickRow: { flexDirection: "row", gap: 10, marginTop: -22 },
    quick: {
        flex: 1,
        alignItems: "center",
        gap: 4,
        paddingVertical: 12,
        borderRadius: 16,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
        elevation: 3,
        shadowColor: Colors.night,
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
    },
    quickText: { fontSize: 13, fontWeight: "600", color: Colors.ink },

    grid: { marginTop: 8 },
    gridWide: { flexDirection: "row", flexWrap: "wrap", gap: 16 },

    section: { marginTop: 20 },
    sectionWide: { flexBasis: "47%", flexGrow: 1 },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginBottom: 8, marginLeft: 4 },
    sectionCard: {
        backgroundColor: Colors.white,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.line,
        paddingHorizontal: 16,
        paddingVertical: 4,
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: "#F1ECE4",
    },
    infoLabel: { width: 96, fontSize: 14, color: Colors.muted },
    infoValue: { flex: 1, fontSize: 15, color: Colors.ink, fontWeight: "500", textAlign: "right" },
    infoEmpty: { color: "#B5A898", fontWeight: "400" },

    sacRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#F1ECE4",
    },
    sacIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(201,162,74,0.16)",
    },
    sacTitle: { fontSize: 15, fontWeight: "600", color: Colors.ink },
    sacDate: { fontSize: 13, color: Colors.muted, marginTop: 2 },

    muted: { fontSize: 14, color: Colors.muted, paddingVertical: 14 },
    notes: { fontSize: 15, color: Colors.ink, lineHeight: 22, paddingVertical: 12 },

    actions: { marginTop: 28, gap: 12 },
    actionBtn: { height: 52 },
    actionsRow: { flexDirection: "row", gap: 12 },
    outlineBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.gold,
        backgroundColor: "rgba(201,162,74,0.08)",
    },
    outlineBtnText: { color: Colors.wine, fontWeight: "700", fontSize: 15 },
    primaryBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 48,
        paddingHorizontal: 20,
        borderRadius: 14,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
    },
    primaryBtnText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
    dangerBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: "#E8C4C1",
        backgroundColor: "#FDF5F4",
    },
    dangerBtnText: { color: Colors.error, fontWeight: "700", fontSize: 15 },
    ghostBtn: {
        height: 48,
        paddingHorizontal: 20,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.line,
        alignItems: "center",
        justifyContent: "center",
    },
    ghostBtnText: { color: Colors.ink, fontWeight: "600", fontSize: 15 },

    errorTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink, marginTop: 14, textAlign: "center" },
    errorText: { fontSize: 14, color: Colors.muted, marginTop: 6, textAlign: "center" },
});
