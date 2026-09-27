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
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import { deleteSacrament, getSacrament, SACRAMENT_META, type Sacrament } from "../../services/sacraments";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canDeleteMembers, canManageMembers } from "../../utils/permissions";
import { formatDate } from "../../utils/format";
import Colors, { fonts } from "../../theme/colors";

export default function SacramentDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const sacramentId = Number(id);

    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
    const canEdit = canManageMembers(user?.role);
    const canDelete = canDeleteMembers(user?.role);

    const [s, setS] = useState<Sacrament | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const load = useCallback(async () => {
        try {
            setS(await getSacrament(sacramentId));
            setError(false);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, [sacramentId]);

    // Recarrega ao voltar da edição
    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const confirmDelete = () => {
        if (!s) return;
        Alert.alert(
            "Apagar este registo?",
            `O registo de ${SACRAMENT_META[s.sacrament_type].label} de ${s.member_name} vai ser apagado. Esta ação não pode ser desfeita.`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Apagar",
                    style: "destructive",
                    onPress: async () => {
                        setDeleting(true);
                        try {
                            await deleteSacrament(sacramentId);
                            router.back();
                        } catch {
                            setDeleting(false);
                            Alert.alert("Não foi apagado", "O servidor recusou o pedido. Tente de novo.");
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

    if (error || !s) {
        return (
            <View style={[styles.center, { padding: 32 }]}>
                <Stack.Screen options={{ headerShown: false }} />
                <Ionicons name="document-outline" size={40} color={Colors.muted} />
                <Text style={styles.errorTitle}>Registo não encontrado</Text>
                <Text style={styles.errorText}>Pode ter sido apagado, ou não tem acesso a ele.</Text>
                <Pressable style={styles.ghostBtn} onPress={() => router.back()}>
                    <Text style={styles.ghostText}>Voltar</Text>
                </Pressable>
            </View>
        );
    }

    const meta = SACRAMENT_META[s.sacrament_type];
    const hasRegistry = s.book || s.page || s.number;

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
                        {canEdit && (
                            <Pressable
                                onPress={() => router.push(`/sacraments/edit/${s.id}`)}
                                style={styles.iconBtn}
                                hitSlop={8}
                                accessibilityLabel="Editar registo"
                            >
                                <Ionicons name="create-outline" size={20} color={Colors.ivory} />
                            </Pressable>
                        )}
                    </View>

                    <View style={styles.heroBody}>
                        <View style={[styles.bigIcon, { backgroundColor: meta.color }]}>
                            <MaterialCommunityIcons name={meta.icon as any} size={38} color="#FFFFFF" />
                        </View>
                        <Text style={styles.kicker}>{meta.label}</Text>
                        <Text style={[styles.name, titleFont]}>{s.member_name}</Text>
                        <Text style={styles.date}>{formatDate(s.date)}</Text>
                    </View>
                </LinearGradient>

                <View style={styles.body}>
                    {/* ---------- Membro ---------- */}
                    <Pressable
                        onPress={() => router.push(`/members/${s.member}`)}
                        style={({ pressed }) => [styles.card, styles.memberRow, pressed && styles.pressed]}
                        accessibilityRole="button"
                    >
                        <Ionicons name="person-circle-outline" size={24} color={Colors.wine} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.rowTitle}>Ver ficha do membro</Text>
                            <Text style={styles.muted}>{s.member_code}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#B5A898" />
                    </Pressable>

                    {/* ---------- Celebração ---------- */}
                    <Text style={styles.section}>Celebração</Text>
                    <View style={styles.card}>
                        <Info icon="calendar-outline" label="Data" value={formatDate(s.date)} />
                        <Info icon="person-outline" label="Celebrante" value={s.celebrant} last />
                    </View>

                    {/* ---------- Registo no livro ---------- */}
                    <Text style={styles.section}>Registo no livro</Text>
                    {hasRegistry ? (
                        <View style={styles.registry}>
                            {[
                                ["Livro", s.book],
                                ["Folha", s.page],
                                ["Número", s.number],
                            ].map(([label, value], i) => (
                                <View key={label} style={[styles.regCell, i > 0 && styles.regDivider]}>
                                    <Text style={styles.regLabel}>{label}</Text>
                                    <Text style={[styles.regValue, titleFont]}>{value || "—"}</Text>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <View style={styles.card}>
                            <Text style={styles.muted}>Ainda sem referência ao livro de registos.</Text>
                        </View>
                    )}

                    {/* ---------- Observações ---------- */}
                    {s.observations ? (
                        <>
                            <Text style={styles.section}>Observações</Text>
                            <View style={styles.card}>
                                <Text style={styles.notes}>{s.observations}</Text>
                            </View>
                        </>
                    ) : null}

                    {/* ---------- Auditoria ---------- */}
                    <Text style={styles.audit}>
                        Registado em {formatDate(s.created_at)}
                        {s.created_by_name ? ` por ${s.created_by_name}` : ""}
                        {s.updated_at && s.updated_at.slice(0, 16) !== s.created_at.slice(0, 16)
                            ? ` · alterado em ${formatDate(s.updated_at)}`
                            : ""}
                    </Text>

                    {/* ---------- Ações ---------- */}
                    {(canEdit || canDelete) && (
                        <View style={styles.actions}>
                            {canEdit && (
                                <Pressable
                                    style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
                                    onPress={() => router.push(`/sacraments/edit/${s.id}`)}
                                >
                                    <Ionicons name="create-outline" size={18} color={Colors.ivory} />
                                    <Text style={styles.primaryText}>Editar registo</Text>
                                </Pressable>
                            )}
                            {canDelete && (
                                <Pressable
                                    style={({ pressed }) => [styles.dangerBtn, pressed && { opacity: 0.8 }]}
                                    onPress={confirmDelete}
                                    disabled={deleting}
                                >
                                    {deleting ? (
                                        <ActivityIndicator color={Colors.error} />
                                    ) : (
                                        <>
                                            <Ionicons name="trash-outline" size={18} color={Colors.error} />
                                            <Text style={styles.dangerText}>Apagar registo</Text>
                                        </>
                                    )}
                                </Pressable>
                            )}
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

function Info({ icon, label, value, last }: { icon: keyof typeof Ionicons.glyphMap; label: string; value?: string | null; last?: boolean }) {
    return (
        <View style={[styles.info, last && { borderBottomWidth: 0 }]}>
            <Ionicons name={icon} size={18} color={Colors.muted} />
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value || "—"}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: Colors.ivory },

    hero: { paddingHorizontal: 20, paddingBottom: 32, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
    topBar: { flexDirection: "row", justifyContent: "space-between" },
    iconBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(250,246,238,0.12)",
    },
    heroBody: { alignItems: "center", marginTop: 4 },
    bigIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 3,
        borderColor: Colors.gold,
    },
    kicker: { color: Colors.gold, fontSize: 13, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase", marginTop: 14 },
    name: { color: Colors.ivory, fontSize: 30, textAlign: "center", marginTop: 4 },
    date: { color: "rgba(250,246,238,0.75)", fontSize: 15, marginTop: 4 },

    body: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: 20 },

    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 16 },
    pressed: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    memberRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: -22 },
    rowTitle: { fontSize: 15, fontWeight: "700", color: Colors.ink },
    muted: { fontSize: 13, color: Colors.muted },

    section: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginTop: 22, marginBottom: 8, marginLeft: 4 },

    info: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#F1ECE4",
    },
    infoLabel: { width: 96, fontSize: 14, color: Colors.muted },
    infoValue: { flex: 1, fontSize: 15, fontWeight: "600", color: Colors.ink, textAlign: "right" },

    registry: {
        flexDirection: "row",
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: "rgba(201,162,74,0.6)",
        backgroundColor: "#FFFDF7",
    },
    regCell: { flex: 1, alignItems: "center", paddingVertical: 16 },
    regDivider: { borderLeftWidth: 1, borderLeftColor: "rgba(201,162,74,0.35)" },
    regLabel: { fontSize: 12, fontWeight: "700", color: Colors.goldDark, textTransform: "uppercase", letterSpacing: 0.6 },
    regValue: { fontSize: 28, color: Colors.ink, marginTop: 2 },

    notes: { fontSize: 15, color: Colors.ink, lineHeight: 22 },
    audit: { fontSize: 12, color: Colors.muted, textAlign: "center", marginTop: 20 },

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
    errorText: { fontSize: 14, color: Colors.muted, marginTop: 6, textAlign: "center" },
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
    ghostText: { color: Colors.ink, fontWeight: "600" },
});
