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
import EventImage from "../../components/events/EventImage";
import {
    addParticipant,
    deleteEvent,
    getEvent,
    getParticipants,
    joinEvent,
    leaveEvent,
    removeParticipant,
    setAttendance,
    STATUS_META,
    type ParishEvent,
    type Participant,
} from "../../services/events";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canDeleteMembers, canManageMembers, isParishStaff } from "../../utils/permissions";
import { MONTHS_SHORT, formatEventRange } from "../../utils/dates";
import Colors, { fonts } from "../../theme/colors";

export default function EventDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const eventId = Number(id);

    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
    const staff = isParishStaff(user?.role);
    const canManage = canManageMembers(user?.role);
    const canDelete = canDeleteMembers(user?.role);

    const [event, setEvent] = useState<ParishEvent | null>(null);
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [busy, setBusy] = useState(false);
    const [togglingId, setTogglingId] = useState<number | null>(null);

    const load = useCallback(async () => {
        try {
            const [ev, parts] = await Promise.all([
                getEvent(eventId),
                staff ? getParticipants(eventId) : Promise.resolve([]),
            ]);
            setEvent(ev);
            setParticipants(parts);
            setError(false);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, [eventId, staff]);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const errMsg = (err: any, fallback: string) => {
        const d = err?.response?.data;
        const v = d?.detail ?? d?.member ?? d?.non_field_errors;
        return (Array.isArray(v) ? v[0] : v) || fallback;
    };

    // ---------- Membro: inscrever / cancelar ----------
    const toggleJoin = async () => {
        if (!event) return;
        setBusy(true);
        try {
            if (event.my_participation) await leaveEvent(event.id);
            else await joinEvent(event.id);
            await load();
        } catch (err) {
            Alert.alert("Não foi possível", errMsg(err, "Tente de novo daqui a pouco."));
        } finally {
            setBusy(false);
        }
    };

    // ---------- Equipa: participantes ----------
    const add = async (memberId: number) => {
        try {
            const p = await addParticipant(eventId, memberId);
            setParticipants((list) => [...list, p].sort((a, b) => a.member_name.localeCompare(b.member_name)));
            setEvent((e) => (e ? { ...e, participant_count: e.participant_count + 1 } : e));
        } catch (err) {
            Alert.alert("Não foi adicionado", errMsg(err, "Não foi possível adicionar este membro."));
        }
    };

    const toggleAttendance = async (p: Participant) => {
        setTogglingId(p.id);
        try {
            const updated = await setAttendance(p.id, !p.attended);
            setParticipants((list) => list.map((x) => (x.id === p.id ? updated : x)));
            setEvent((e) => (e ? { ...e, attended_count: e.attended_count + (updated.attended ? 1 : -1) } : e));
        } catch (err) {
            Alert.alert("Erro", errMsg(err, "Não foi possível atualizar a presença."));
        } finally {
            setTogglingId(null);
        }
    };

    const remove = (p: Participant) => {
        Alert.alert("Remover participante", `Retirar ${p.member_name} deste evento?`, [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Remover",
                style: "destructive",
                onPress: async () => {
                    try {
                        await removeParticipant(p.id);
                        setParticipants((list) => list.filter((x) => x.id !== p.id));
                        setEvent((e) =>
                            e
                                ? {
                                      ...e,
                                      participant_count: e.participant_count - 1,
                                      attended_count: e.attended_count - (p.attended ? 1 : 0),
                                  }
                                : e
                        );
                    } catch (err) {
                        Alert.alert("Erro", errMsg(err, "Não foi possível remover."));
                    }
                },
            },
        ]);
    };

    const confirmDelete = () => {
        if (!event) return;
        Alert.alert(
            "Apagar evento?",
            `"${event.title}" e as ${event.participant_count} inscrições vão ser apagados. Se o evento só foi adiado ou não se realizou, é melhor mudar o estado para "Cancelado".`,
            [
                { text: "Voltar", style: "cancel" },
                {
                    text: "Apagar",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteEvent(event.id);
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

    if (error || !event) {
        return (
            <View style={[styles.center, { padding: 32 }]}>
                <Stack.Screen options={{ headerShown: false }} />
                <Ionicons name="calendar-clear-outline" size={40} color={Colors.muted} />
                <Text style={styles.errorTitle}>Evento não encontrado</Text>
                <Pressable style={styles.ghostBtn} onPress={() => router.back()}>
                    <Text style={styles.ghostText}>Voltar</Text>
                </Pressable>
            </View>
        );
    }

    const start = new Date(event.start_date);
    const status = STATUS_META[event.status];
    const ended = new Date(event.end_date).getTime() < Date.now();
    const open = event.status !== "CANCELLED" && !ended;
    const mine = event.my_participation;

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
                        {canManage && (
                            <Pressable
                                onPress={() => router.push(`/events/edit/${event.id}`)}
                                style={styles.iconBtn}
                                hitSlop={8}
                                accessibilityLabel="Editar evento"
                            >
                                <Ionicons name="create-outline" size={20} color={Colors.ivory} />
                            </Pressable>
                        )}
                    </View>

                    <View style={styles.heroBody}>
                        <View style={styles.bigDate}>
                            <Text style={styles.bigMonth}>{MONTHS_SHORT[start.getMonth()]}</Text>
                            <Text style={[styles.bigDay, titleFont]}>{start.getDate()}</Text>
                        </View>
                        <Text style={[styles.title, titleFont]}>{event.title}</Text>
                                                <View style={[styles.statusPill, { borderColor: status.color }]}>
                            <View style={[styles.statusDot, { backgroundColor: status.color }]} />
                            <Text style={styles.statusText}>{status.label}</Text>
                        </View>
                    </View>
                </LinearGradient>

                <View style={styles.body}>
                    {/* ---------- Quando e onde ---------- */}
                    <View style={[styles.card, { marginTop: -22 }]}>
                        <Info icon="time-outline" text={formatEventRange(event.start_date, event.end_date)} />
                        <Info icon="location-outline" text={event.location} />
                        {event.organizer ? <Info icon="people-outline" text={`Organização: ${event.organizer}`} last /> : null}
                    </View>

                    {/* ---------- Cartaz ou fotografia ---------- */}
                    <View style={{ marginTop: 16 }}>
                        <EventImage
                            eventId={event.id}
                            image={event.image}
                            canEdit={canManage}
                            onChange={(urls) => setEvent((e) => (e ? { ...e, ...urls } : e))}
                        />
                    </View>

                    {/* ---------- Inscrição do próprio membro ---------- */}
                    {user?.member && (
                        <View style={styles.joinBox}>
                            {mine?.attended ? (
                                <View style={styles.joinDone}>
                                    <Ionicons name="checkmark-circle" size={22} color="#2F6B4F" />
                                    <Text style={styles.joinDoneText}>Esteve presente neste evento</Text>
                                </View>
                            ) : open ? (
                                <Pressable
                                    onPress={toggleJoin}
                                    disabled={busy}
                                    style={({ pressed }) => [
                                        mine ? styles.joinedBtn : styles.joinBtn,
                                        pressed && { opacity: 0.9 },
                                    ]}
                                    accessibilityRole="button"
                                >
                                    {busy ? (
                                        <ActivityIndicator color={mine ? Colors.wine : Colors.ivory} />
                                    ) : (
                                        <>
                                            <Ionicons
                                                name={mine ? "checkmark-circle" : "hand-right-outline"}
                                                size={20}
                                                color={mine ? Colors.wine : Colors.ivory}
                                            />
                                            <Text style={mine ? styles.joinedText : styles.joinText}>
                                                {mine ? "Inscrito · tocar para cancelar" : "Vou participar"}
                                            </Text>
                                        </>
                                    )}
                                </Pressable>
                            ) : (
                                <Text style={styles.muted}>
                                    {event.status === "CANCELLED" ? "Este evento foi cancelado." : "Este evento já terminou."}
                                </Text>
                            )}
                        </View>
                    )}

                    {/* ---------- Descrição ---------- */}
                    {event.description ? (
                        <>
                            <Text style={styles.section}>Sobre o evento</Text>
                            <View style={styles.card}>
                                <Text style={styles.description}>{event.description}</Text>
                            </View>
                        </>
                    ) : null}

                    {/* ---------- Participantes (equipa) ---------- */}
                    {staff && (
                        <>
                            <View style={styles.sectionRow}>
                                <Text style={styles.section}>Participantes</Text>
                                <Text style={styles.counts}>
                                    {event.participant_count} inscritos · {event.attended_count} presentes
                                </Text>
                            </View>

                            {canManage && (
                                <View style={{ marginBottom: 10 }}>
                                    <MemberPicker value={null} onChange={(m) => add(m.id)} placeholder="Adicionar participante" />
                                </View>
                            )}

                            <View style={styles.card}>
                                {participants.length === 0 ? (
                                    <Text style={styles.muted}>Ainda ninguém inscrito.</Text>
                                ) : (
                                    participants.map((p, i) => (
                                        <View key={p.id} style={[styles.pRow, i === participants.length - 1 && { borderBottomWidth: 0 }]}>
                                            <MemberAvatar id={p.member} firstName={p.member_name} lastName={p.member_name.split(" ").pop()} size={38} />
                                            <Pressable style={{ flex: 1 }} onPress={() => router.push(`/members/${p.member}`)}>
                                                <Text style={styles.pName} numberOfLines={1}>{p.member_name}</Text>
                                                <Text style={styles.pCode}>{p.member_code}</Text><Text style={styles.muted}>{p.member_code}</Text>
                                            </Pressable>

                                            {canManage ? (
                                                <>
                                                    <Pressable
                                                        onPress={() => toggleAttendance(p)}
                                                        disabled={togglingId === p.id}
                                                        style={[styles.attend, p.attended && styles.attendOn]}
                                                        accessibilityRole="checkbox"
                                                        accessibilityState={{ checked: p.attended }}
                                                        accessibilityLabel={`Presença de ${p.member_name}`}
                                                    >
                                                        {togglingId === p.id ? (
                                                            <ActivityIndicator size="small" color={p.attended ? "#FFFFFF" : Colors.wine} />
                                                        ) : (
                                                            <>
                                                                <Ionicons
                                                                    name={p.attended ? "checkmark" : "ellipse-outline"}
                                                                    size={16}
                                                                    color={p.attended ? "#FFFFFF" : Colors.muted}
                                                                />
                                                                <Text style={[styles.attendText, p.attended && { color: "#FFFFFF" }]}>
                                                                    {p.attended ? "Presente" : "Presença"}
                                                                </Text>
                                                            </>
                                                        )}
                                                    </Pressable>
                                                    <Pressable onPress={() => remove(p)} hitSlop={8} accessibilityLabel={`Remover ${p.member_name}`}>
                                                        <Ionicons name="close-circle-outline" size={22} color="#B5A898" />
                                                    </Pressable>
                                                </>
                                            ) : p.attended ? (
                                                <Ionicons name="checkmark-circle" size={20} color="#2F6B4F" />
                                            ) : null}
                                        </View>
                                    ))
                                )}
                            </View>
                        </>
                    )}

                    {/* ---------- Ações ---------- */}
                    {(canManage || canDelete) && (
                        <View style={styles.actions}>
                            {canManage && (
                                <Pressable style={styles.primaryBtn} onPress={() => router.push(`/events/edit/${event.id}`)}>
                                    <Ionicons name="create-outline" size={18} color={Colors.ivory} />
                                    <Text style={styles.primaryText}>Editar evento</Text>
                                </Pressable>
                            )}
                            {canDelete && (
                                <Pressable style={styles.dangerBtn} onPress={confirmDelete}>
                                    <Ionicons name="trash-outline" size={18} color={Colors.error} />
                                    <Text style={styles.dangerText}>Apagar evento</Text>
                                </Pressable>
                            )}
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

function Info({ icon, text, last }: { icon: keyof typeof Ionicons.glyphMap; text: string; last?: boolean }) {
    return (
        <View style={[styles.info, last && { borderBottomWidth: 0 }]}>
            <Ionicons name={icon} size={18} color={Colors.wine} />
            <Text style={styles.infoText}>{text}</Text>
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
    bigDate: {
        width: 76,
        paddingVertical: 8,
        borderRadius: 18,
        alignItems: "center",
        backgroundColor: "rgba(250,246,238,0.1)",
        borderWidth: 2,
        borderColor: Colors.gold,
    },
    bigMonth: { color: Colors.gold, fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1 },
    bigDay: { color: Colors.ivory, fontSize: 36, marginTop: -4 },
    title: { color: Colors.ivory, fontSize: 28, textAlign: "center", marginTop: 14 },
        statusPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 10,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 10,
        borderWidth: 1,
        backgroundColor: "rgba(250,246,238,0.10)",
    },
    statusDot: { width: 8, height: 8, borderRadius: 4 },
    statusText: { fontSize: 13, fontWeight: "700", color: Colors.ivory },

    body: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: 20 },
    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, paddingHorizontal: 16, paddingVertical: 4 },
    info: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F1ECE4" },
    infoText: { flex: 1, fontSize: 15, color: Colors.ink, fontWeight: "500" },

    joinBox: { marginTop: 16 },
    joinBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 56,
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
        borderRadius: 16,
        borderWidth: 2,
        borderColor: Colors.gold,
        backgroundColor: "rgba(201,162,74,0.10)",
    },
    joinedText: { color: Colors.wine, fontSize: 16, fontWeight: "700" },
    joinDone: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 16, borderRadius: 16, backgroundColor: "rgba(47,107,79,0.10)" },
    joinDoneText: { color: "#2F6B4F", fontWeight: "700", fontSize: 15 },

    section: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginTop: 22, marginBottom: 8, marginLeft: 4 },
    sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
    counts: { fontSize: 13, color: Colors.muted },
    description: { fontSize: 15, color: Colors.ink, lineHeight: 22, paddingVertical: 12 },
    muted: { fontSize: 14, color: Colors.muted, paddingVertical: 12, textAlign: "center" },

    pRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F1ECE4" },
    pName: { fontSize: 15, fontWeight: "700", color: Colors.ink },
    pCode: { fontSize: 13, color: Colors.muted, marginTop: 1 },
    attend: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        minWidth: 96,
        justifyContent: "center",
        paddingHorizontal: 10,
        height: 34,
        borderRadius: 17,
        borderWidth: 1.5,
        borderColor: Colors.line,
    },
    attendOn: { backgroundColor: "#2F6B4F", borderColor: "#2F6B4F" },
    attendText: { fontSize: 13, fontWeight: "700", color: Colors.muted },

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