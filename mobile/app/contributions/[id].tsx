import { useCallback, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    Alert,
    Share,
    StyleSheet,
} from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import ScreenHero from "../../components/layout/ScreenHero";
import { deleteContribution, getContribution, PAYMENT_META, type Contribution } from "../../services/contributions";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canDeleteFinance, canSeeFinance } from "../../utils/permissions";
import { formatDate, formatMoney } from "../../utils/format";
import Colors, { fonts } from "../../theme/colors";

export default function ContributionDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const contributionId = Number(id);

    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user } = useCurrentUser();
    const finance = canSeeFinance(user?.role);
    const canDelete = canDeleteFinance(user?.role);

    const [c, setC] = useState<Contribution | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const load = useCallback(async () => {
        try {
            setC(await getContribution(contributionId));
            setError(false);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, [contributionId]);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const share = () => {
        if (!c) return;
        Share.share({
            message:
                `Recibo ${c.receipt_number}\n` +
                `${c.member_name} (${c.member_code})\n` +
                `${c.category_name}: ${formatMoney(c.amount)}\n` +
                `${formatDate(c.contribution_date)} · ${PAYMENT_META[c.payment_method]?.label ?? c.payment_method}\n\n` +
                `Paróquia Digital · Obrigado pela sua contribuição.`,
        });
    };

    const confirmDelete = () => {
        if (!c) return;
        Alert.alert(
            "Apagar contribuição?",
            `O recibo ${c.receipt_number} (${formatMoney(c.amount)}) deixa de contar nos totais. O número não volta a ser usado. Para corrigir um valor, use "Corrigir" em vez de apagar.`,
            [
                { text: "Voltar", style: "cancel" },
                {
                    text: "Apagar",
                    style: "destructive",
                    onPress: async () => {
                        setDeleting(true);
                        try {
                            await deleteContribution(c.id);
                            router.back();
                        } catch (err: any) {
                            setDeleting(false);
                            Alert.alert("Não foi apagada", err?.response?.data?.detail ?? "Tente de novo.");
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

    if (error || !c) {
        return (
            <View style={styles.screen}>
                <Stack.Screen options={{ headerShown: false }} />
                <ScreenHero title="Recibo" back showBell={false} />
                <View style={[styles.center, { padding: 32 }]}>
                    <Ionicons name="receipt-outline" size={40} color={Colors.muted} />
                    <Text style={styles.errorTitle}>Contribuição não encontrada</Text>
                    <Text style={styles.errorText}>Pode ter sido apagada, ou não tem acesso a ela.</Text>
                </View>
            </View>
        );
    }

    const method = PAYMENT_META[c.payment_method];

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero title="Recibo" subtitle={c.receipt_number} back showBell={false} />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 32 }]}>
                {/* ---------- O recibo ---------- */}
                <View style={styles.receipt}>
                    <View style={styles.receiptHead}>
                        <MaterialCommunityIcons name="cross" size={20} color={Colors.gold} />
                        <Text style={[styles.parish, titleFont]}>Paróquia Digital</Text>
                        <Text style={styles.receiptNo}>{c.receipt_number}</Text>
                    </View>

                    <View style={styles.dashed} />

                    <Text style={styles.amountLabel}>Valor recebido</Text>
                    <Text style={[styles.amount, titleFont]} adjustsFontSizeToFit numberOfLines={1}>
                        {formatMoney(c.amount)}
                    </Text>
                    <View style={styles.categoryPill}>
                        <Text style={styles.categoryText}>{c.category_name}</Text>
                    </View>

                    <View style={styles.dashed} />

                    <Row label="Membro" value={`${c.member_name}`} sub={c.member_code} />
                    <Row label="Data" value={formatDate(c.contribution_date)} />
                    <Row label="Pagamento" value={method?.label ?? c.payment_method} icon={method?.icon} />
                    {c.notes ? <Row label="Observações" value={c.notes} /> : null}
                    {finance ? (
                        <Row
                            label="Registado por"
                            value={c.created_by_name ?? "—"}
                            sub={`em ${formatDate(c.created_at)}`}
                            last
                        />
                    ) : null}
                </View>

                {/* ---------- Ações ---------- */}
                <Pressable style={({ pressed }) => [styles.shareBtn, pressed && { opacity: 0.9 }]} onPress={share}>
                    <Ionicons name="share-social-outline" size={20} color={Colors.wine} />
                    <Text style={styles.shareText}>Partilhar recibo</Text>
                </Pressable>

                {finance && (
                    <View style={{ gap: 12, marginTop: 12 }}>
                        <Pressable
                            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
                            onPress={() => router.push(`/contributions/edit/${c.id}`)}
                        >
                            <Ionicons name="create-outline" size={18} color={Colors.ivory} />
                            <Text style={styles.primaryText}>Corrigir</Text>
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [styles.ghostBtn, pressed && { opacity: 0.9 }]}
                            onPress={() =>
                                router.push({
                                    pathname: "/contributions/create",
                                    params: { member: c.member, name: c.member_name, code: c.member_code },
                                })
                            }
                        >
                            <Ionicons name="add-circle-outline" size={18} color={Colors.wine} />
                            <Text style={styles.ghostText}>Nova contribuição de {c.member_name.split(" ")[0]}</Text>
                        </Pressable>

                        {canDelete && (
                            <Pressable style={styles.dangerBtn} onPress={confirmDelete} disabled={deleting}>
                                {deleting ? (
                                    <ActivityIndicator color={Colors.error} />
                                ) : (
                                    <>
                                        <Ionicons name="trash-outline" size={18} color={Colors.error} />
                                        <Text style={styles.dangerText}>Apagar</Text>
                                    </>
                                )}
                            </Pressable>
                        )}
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

function Row({ label, value, sub, icon, last }: { label: string; value: string; sub?: string; icon?: string; last?: boolean }) {
    return (
        <View style={[styles.row, last && { borderBottomWidth: 0 }]}>
            <Text style={styles.rowLabel}>{label}</Text>
            <View style={{ flex: 1, alignItems: "flex-end" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                    {icon ? <Ionicons name={icon as any} size={15} color={Colors.muted} /> : null}
                    <Text style={styles.rowValue}>{value}</Text>
                </View>
                {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: Colors.ivory },
    body: { width: "100%", maxWidth: 560, alignSelf: "center", paddingHorizontal: 20, paddingTop: 20 },

    receipt: {
        backgroundColor: Colors.white,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: Colors.line,
        borderTopWidth: 4,
        borderTopColor: Colors.gold,
        padding: 20,
        elevation: 3,
        shadowColor: Colors.night,
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
    },
    receiptHead: { alignItems: "center", gap: 4 },
    parish: { fontSize: 22, color: Colors.ink },
    receiptNo: { fontSize: 13, fontWeight: "800", color: Colors.goldDark, letterSpacing: 1 },
    dashed: { borderBottomWidth: 1.5, borderStyle: "dashed", borderColor: Colors.line, marginVertical: 16 },
    amountLabel: { textAlign: "center", fontSize: 13, color: Colors.muted },
    amount: { textAlign: "center", fontSize: 40, color: "#2F6B4F", marginTop: 2 },
    categoryPill: {
        alignSelf: "center",
        marginTop: 8,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 10,
        backgroundColor: "rgba(201,162,74,0.16)",
    },
    categoryText: { fontSize: 13, fontWeight: "700", color: Colors.goldDark },

    row: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: "#F1ECE4" },
    rowLabel: { width: 100, fontSize: 14, color: Colors.muted },
    rowValue: { fontSize: 15, fontWeight: "600", color: Colors.ink, textAlign: "right", flexShrink: 1 },
    rowSub: { fontSize: 12, color: Colors.muted, marginTop: 1 },

    shareBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 52,
        marginTop: 20,
        borderRadius: 14,
        borderWidth: 2,
        borderColor: Colors.gold,
        backgroundColor: "rgba(201,162,74,0.10)",
    },
    shareText: { color: Colors.wine, fontWeight: "700", fontSize: 15 },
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
    ghostBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 52,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: Colors.white,
    },
    ghostText: { color: Colors.wine, fontWeight: "700", fontSize: 15 },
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
});