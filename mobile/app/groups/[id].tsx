import { useCallback, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    Alert,
    StyleSheet,
} from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import MemberPicker from "../../components/members/MemberPicker";
import MemberAvatar from "../../components/members/MemberAvatar";
import {
    addGroupMember,
    deleteGroup,
    getGroup,
    getGroupMembers,
    joinGroup,
    leaveGroup,
    removeGroupMember,
    setLeadership,
    type Group,
    type GroupMembership,
} from "../../services/groups";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canDeleteMembers, canManageMembers, isParishStaff } from "../../utils/permissions";
import { formatDate } from "../../utils/format";
import Colors, { fonts } from "../../theme/colors";

export default function GroupDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const groupId = Number(id);

    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
    const staff = isParishStaff(user?.role);
    const manager = canManageMembers(user?.role);
    const canDelete = canDeleteMembers(user?.role);

    const [group, setGroup] = useState<Group | null>(null);
    const [members, setMembers] = useState<GroupMembership[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [busy, setBusy] = useState(false);
    const [workingId, setWorkingId] = useState<number | null>(null);

    const load = useCallback(async () => {
        try {
            const [g, list] = await Promise.all([getGroup(groupId), getGroupMembers(groupId)]);
            setGroup(g);
            setMembers(list);
            setError(false);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, [groupId]);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const errMsg = (err: any, fallback: string) => {
        const d = err?.response?.data;
        const v = d?.detail ?? d?.member ?? d?.group;
        return (Array.isArray(v) ? v[0] : v) || fallback;
    };

    const isLeader = !!group?.my_membership?.leadership;
    const canEditMembers = manager || isLeader;
    // A lista completa só aparece a quem é da equipa ou pertence ao grupo
    const seesMembers = staff || !!group?.my_membership;

    // ---------- Juntar-se / sair ----------
    const toggleJoin = () => {
        if (!group) return;
        const run = async () => {
            setBusy(true);
            try {
                if (group.my_membership) await leaveGroup(group.id);
                else await joinGroup(group.id);
                await load();
            } catch (err) {
                Alert.alert("Não foi possível", errMsg(err, "Tente de novo daqui a pouco."));
            } finally {
                setBusy(false);
            }
        };
        if (group.my_membership) {
            Alert.alert("Sair do grupo?", `Deixa de fazer parte de ${group.name}.`, [
                { text: "Ficar", style: "cancel" },
                { text: "Sair", style: "destructive", onPress: run },
            ]);
        } else run();
    };

    // ---------- Gestão de membros ----------
    const add = async (memberId: number) => {
        try {
            const row = await addGroupMember(groupId, memberId);
            setMembers((list) => [...list, row].sort((a, b) => a.member_name.localeCompare(b.member_name)));
            setGroup((g) => (g ? { ...g, member_count: g.member_count + 1 } : g));
        } catch (err) {
            Alert.alert("Não foi adicionado", errMsg(err, "Não foi possível adicionar este membro."));
        }
    };

    const toggleLeader = async (m: GroupMembership) => {
        setWorkingId(m.id);
        try {
            const updated = await setLeadership(m.id, !m.leadership);
            setMembers((list) => list.map((x) => (x.id === m.id ? updated : x)));
            await load(); // atualiza os líderes no cabeçalho
        } catch (err) {
            Alert.alert("Erro", errMsg(err, "Não foi possível alterar a liderança."));
        } finally {
            setWorkingId(null);
        }
    };

    const remove = (m: GroupMembership) => {
        Alert.alert("Remover do grupo", `Retirar ${m.member_name} de ${group?.name}?`, [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Remover",
                style: "destructive",
                onPress: async () => {
                    try {
                        await removeGroupMember(m.id);
                        setMembers((list) => list.filter((x) => x.id !== m.id));
                        setGroup((g) => (g ? { ...g, member_count: g.member_count - 1 } : g));
                    } catch (err) {
                        Alert.alert("Não foi removido", errMsg(err, "Tente de novo."));
                    }
                },
            },
        ]);
    };

    const confirmDelete = () => {
        if (!group) return;
        Alert.alert(
            "Apagar grupo?",
            `"${group.name}" e as ${group.member_count} participações vão ser apagados. Se o grupo só parou por uns tempos, é melhor desativá-lo em "Editar".`,
            [
                { text: "Voltar", style: "cancel" },
                {
                    text: "Apagar",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteGroup(group.id);
                            router.back();
                        } catch (err) {
                            Alert.alert("Não foi apagado", errMsg(err, "Tente de novo."));
                        }
                    },
                },
            ]
        );
    };

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    if (loading) {
        return (
            <View style={styles.center}>
                <Stack.Screen options={{ headerShown: false }} />
                <ActivityIndicator size="large" color={Colors.wine} />
            </View>
        );
    }

    if (error || !group) {
        return (
            <View style={[styles.center, { padding: 32 }]}>
                <Stack.Screen options={{ headerShown: false }} />
                <Ionicons name="people-outline" size={40} color={Colors.muted} />
                <Text style={styles.errorTitle}>Grupo não encontrado</Text>
                <Pressable style={styles.ghostBtn} onPress={() => router.back()}>
                    <Text style={styles.ghostText}>Voltar</Text>
                </Pressable>
            </View>
        );
    }

    const leaders = members.filter((m) => m.leadership);

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
                {/* ---------- Cabeçalho ---------- */}
                <LinearGradient colors={[Colors.wine, "#2E0F2A", Colors.night]} style={[styles.hero, { paddingTop: insets.top + 8 }]}>
                    <View style={styles.topBar}>
                        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8} accessibilityLabel="Voltar">
                            <Ionicons name="chevron-back" size={22} color={Colors.ivory} />
                        </Pressable>
                        {manager && (
                            <Pressable onPress={() => router.push(`/groups/edit/${group.id}`)} style={styles.iconBtn} hitSlop={8} accessibilityLabel="Editar grupo">
                                <Ionicons name="create-outline" size={20} color={Colors.ivory} />
                            </Pressable>
                        )}
                    </View>

                    <View style={styles.heroBody}>
                        <View style={styles.bigIcon}>
                            <Text style={[styles.bigInitial, titleFont]}>{group.name.charAt(0).toUpperCase()}</Text>
                        </View>
                        <Text style={[styles.name, titleFont]}>{group.name}</Text>
                        <View style={styles.heroPills}>
                            <View style={styles.heroPill}>
                                <Ionicons name="people" size={13} color={Colors.gold} />
                                <Text style={styles.heroPillText}>
                                    {group.member_count} {group.member_count === 1 ? "membro" : "membros"}
                                </Text>
                            </View>
                            {!group.active && (
                                <View style={styles.heroPill}>
                                    <Text style={styles.heroPillText}>Inativo</Text>
                                </View>
                            )}
                            {isLeader && (
                                <View style={styles.heroPill}>
                                    <Ionicons name="star" size={13} color={Colors.gold} />
                                    <Text style={styles.heroPillText}>É líder</Text>
                                </View>
                            )}
                        </View>
                    </View>
                </LinearGradient>

                <View style={styles.body}>
                    {/* ---------- Quando e líderes ---------- */}
                    <View style={[styles.card, { marginTop: -22 }]}>
                        <Info icon="time-outline" text={group.meeting_info || "Horário de encontro por definir"} muted={!group.meeting_info} />
                        <Info
                            icon="star-outline"
                            text={
                                group.leaders.length
                                    ? `Líder${group.leaders.length > 1 ? "es" : ""}: ${group.leaders.map((l) => l.name).join(", ")}`
                                    : "Ainda sem líder"
                            }
                            muted={!group.leaders.length}
                            last
                        />
                    </View>

                    {/* ---------- Juntar-se ---------- */}
                    {user?.member && group.active && !isLeader && (
                        <Pressable
                            onPress={toggleJoin}
                            disabled={busy}
                            style={({ pressed }) => [group.my_membership ? styles.joinedBtn : styles.joinBtn, pressed && { opacity: 0.9 }]}
                            accessibilityRole="button"
                        >
                            {busy ? (
                                <ActivityIndicator color={group.my_membership ? Colors.wine : Colors.ivory} />
                            ) : (
                                <>
                                    <Ionicons
                                        name={group.my_membership ? "checkmark-circle" : "person-add-outline"}
                                        size={20}
                                        color={group.my_membership ? Colors.wine : Colors.ivory}
                                    />
                                    <Text style={group.my_membership ? styles.joinedText : styles.joinText}>
                                        {group.my_membership ? "Participa · tocar para sair" : "Quero participar"}
                                    </Text>
                                </>
                            )}
                        </Pressable>
                    )}

                    {/* ---------- Descrição ---------- */}
                    {group.description ? (
                        <>
                            <Text style={styles.section}>Sobre o grupo</Text>
                            <View style={styles.card}>
                                <Text style={styles.description}>{group.description}</Text>
                            </View>
                        </>
                    ) : null}

                    {/* ---------- Membros ---------- */}
                    {seesMembers && (
                        <>
                            <View style={styles.sectionRow}>
                                <Text style={styles.section}>Membros</Text>
                                <Text style={styles.counts}>
                                    {members.length} · {leaders.length} {leaders.length === 1 ? "líder" : "líderes"}
                                </Text>
                            </View>

                            {canEditMembers && group.active && (
                                <View style={{ marginBottom: 10 }}>
                                    <MemberPicker value={null} onChange={(m) => add(m.id)} placeholder="Adicionar membro ao grupo" />
                                </View>
                            )}

                            <View style={styles.card}>
                                {members.length === 0 ? (
                                    <Text style={styles.muted}>Ainda ninguém neste grupo.</Text>
                                ) : (
                                    members.map((m, i) => (
                                        <View key={m.id} style={[styles.mRow, i === members.length - 1 && { borderBottomWidth: 0 }]}>
                                            <MemberAvatar id={m.member} firstName={m.member_name} lastName={m.member_name.split(" ").pop()} size={38} />
                                            <Pressable style={{ flex: 1, minWidth: 0 }} onPress={() => staff && router.push(`/members/${m.member}`)} disabled={!staff}>
                                                <View style={styles.nameRow}>
                                                    <Text style={styles.mName} numberOfLines={1}>{m.member_name}</Text>
                                                    {m.leadership && <Ionicons name="star" size={14} color={Colors.gold} />}
                                                </View>
                                                <Text style={styles.mSub}>Desde {formatDate(m.joined_at)}</Text>
                                            </Pressable>

                                            {manager && (
                                                <Pressable
                                                    onPress={() => toggleLeader(m)}
                                                    disabled={workingId === m.id}
                                                    style={[styles.leaderBtn, m.leadership && styles.leaderOn]}
                                                    accessibilityRole="checkbox"
                                                    accessibilityState={{ checked: m.leadership }}
                                                    accessibilityLabel={`Líder: ${m.member_name}`}
                                                >
                                                    {workingId === m.id ? (
                                                        <ActivityIndicator size="small" color={m.leadership ? Colors.ink : Colors.wine} />
                                                    ) : (
                                                        <>
                                                            <Ionicons name={m.leadership ? "star" : "star-outline"} size={14} color={m.leadership ? Colors.ink : Colors.muted} />
                                                            <Text style={[styles.leaderText, m.leadership && { color: Colors.ink }]}>Líder</Text>
                                                        </>
                                                    )}
                                                </Pressable>
                                            )}

                                            {canEditMembers && (manager || !m.leadership) && (
                                                <Pressable onPress={() => remove(m)} hitSlop={8} accessibilityLabel={`Remover ${m.member_name}`}>
                                                    <Ionicons name="close-circle-outline" size={22} color="#B5A898" />
                                                </Pressable>
                                            )}
                                        </View>
                                    ))
                                )}
                            </View>
                        </>
                    )}

                    {/* ---------- Ações ---------- */}
                    {(manager || canDelete) && (
                        <View style={styles.actions}>
                            {manager && (
                                <Pressable style={styles.primaryBtn} onPress={() => router.push(`/groups/edit/${group.id}`)}>
                                    <Ionicons name="create-outline" size={18} color={Colors.ivory} />
                                    <Text style={styles.primaryText}>Editar grupo</Text>
                                </Pressable>
                            )}
                            {canDelete && (
                                <Pressable style={styles.dangerBtn} onPress={confirmDelete}>
                                    <Ionicons name="trash-outline" size={18} color={Colors.error} />
                                    <Text style={styles.dangerText}>Apagar grupo</Text>
                                </Pressable>
                            )}
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

function Info({ icon, text, muted, last }: { icon: keyof typeof Ionicons.glyphMap; text: string; muted?: boolean; last?: boolean }) {
    return (
        <View style={[styles.info, last && { borderBottomWidth: 0 }]}>
            <Ionicons name={icon} size={18} color={Colors.wine} />
            <Text style={[styles.infoText, muted && { color: Colors.muted, fontWeight: "400" }]}>{text}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: Colors.ivory },

    hero: { paddingHorizontal: 20, paddingBottom: 40, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
    topBar: { flexDirection: "row", justifyContent: "space-between" },
    iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(250,246,238,0.12)" },
    heroBody: { alignItems: "center", marginTop: 4 },
    bigIcon: {
        width: 80,
        height: 80,
        borderRadius: 24,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(250,246,238,0.1)",
        borderWidth: 2,
        borderColor: Colors.gold,
    },
    bigInitial: { color: Colors.ivory, fontSize: 40 },
    name: { color: Colors.ivory, fontSize: 30, textAlign: "center", marginTop: 14 },
    heroPills: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 10 },
    heroPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "rgba(201,162,74,0.5)",
    },
    heroPillText: { color: Colors.ivory, fontSize: 13, fontWeight: "600" },

    body: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: 20 },
    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, paddingHorizontal: 16, paddingVertical: 4 },
    info: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F1ECE4" },
    infoText: { flex: 1, fontSize: 15, color: Colors.ink, fontWeight: "500" },

    joinBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 56,
        marginTop: 16,
        borderRadius: 16,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
    },
    joinText: { color: Colors.ivory, fontSize: 17, fontWeight: "700" },
    joinedBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 56,
        marginTop: 16,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: Colors.gold,
        backgroundColor: "rgba(201,162,74,0.10)",
    },
    joinedText: { color: Colors.wine, fontSize: 16, fontWeight: "700" },

    section: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginTop: 22, marginBottom: 8, marginLeft: 4 },
    sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
    counts: { fontSize: 13, color: Colors.muted },
    description: { fontSize: 15, color: Colors.ink, lineHeight: 22, paddingVertical: 12 },
    muted: { fontSize: 14, color: Colors.muted, paddingVertical: 12, textAlign: "center" },

    mRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F1ECE4" },
    nameRow: { flexDirection: "row", alignItems: "center", gap: 5 },
    mName: { fontSize: 15, fontWeight: "700", color: Colors.ink, flexShrink: 1 },
    mSub: { fontSize: 12, color: Colors.muted, marginTop: 1 },
    leaderBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 10,
        height: 32,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: Colors.line,
    },
    leaderOn: { backgroundColor: Colors.gold, borderColor: Colors.gold },
    leaderText: { fontSize: 13, fontWeight: "700", color: Colors.muted },

    actions: { marginTop: 24, gap: 12 },
    primaryBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 52,
        borderRadius: 14,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
    },
    primaryText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
    dangerBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 52,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: "#E8C4C1",
        backgroundColor: "#FDF5F4",
    },
    dangerText: { color: Colors.error, fontWeight: "700", fontSize: 15 },

    errorTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink, marginTop: 14 },
    ghostBtn: { marginTop: 20, height: 46, paddingHorizontal: 20, borderRadius: 14, borderWidth: 1.5, borderColor: Colors.line, alignItems: "center", justifyContent: "center" },
    ghostText: { color: Colors.ink, fontWeight: "600" },
});