import { useCallback, useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHero from "../../components/layout/ScreenHero";
import { deleteExpense, getExpense, type Expense } from "../../services/finance";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canDeleteFinance, canSeeFinance } from "../../utils/permissions";
import { formatDate, formatMoney } from "../../utils/format";
import Colors from "../../theme/colors";

export default function ExpenseDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const expenseId = Number(id);
    const insets = useSafeAreaInsets();
    const { user } = useCurrentUser();
    const finance = canSeeFinance(user?.role);
    const canDelete = canDeleteFinance(user?.role);

    const [e, setE] = useState<Expense | null>(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);

    const load = useCallback(async () => {
        try {
            setE(await getExpense(expenseId));
        } catch {
            setE(null);
        } finally {
            setLoading(false);
        }
    }, [expenseId]);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const confirmDelete = () => {
        if (!e) return;
        Alert.alert("Apagar despesa?", `"${e.description}" (${formatMoney(e.amount)}) deixa de contar nos totais. Para corrigir um valor, use "Corrigir".`, [
            { text: "Voltar", style: "cancel" },
            {
                text: "Apagar",
                style: "destructive",
                onPress: async () => {
                    setDeleting(true);
                    try {
                        await deleteExpense(e.id);
                        router.back();
                    } catch (err: any) {
                        setDeleting(false);
                        Alert.alert("Não foi apagada", err?.response?.data?.detail ?? "Tente de novo.");
                    }
                },
            },
        ]);
    };

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero title="Despesa" subtitle={e?.category_name} back showBell={false} />

            {loading ? (
                <ActivityIndicator style={{ marginTop: 48 }} size="large" color={Colors.wine} />
            ) : !e || !finance ? (
                <View style={styles.center}>
                    <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                    <Text style={styles.muted}>
                        {!finance ? "Esta área é reservada à tesouraria." : "Despesa não encontrada."}
                    </Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 32 }]}>
                    <View style={styles.card}>
                        <Text style={styles.label}>Valor pago</Text>
                        <Text style={styles.amount} adjustsFontSizeToFit numberOfLines={1}>−{formatMoney(e.amount)}</Text>
                        <Text style={styles.description}>{e.description}</Text>
                    </View>

                    <View style={[styles.card, { marginTop: 14, paddingVertical: 4 }]}>
                        <Row icon="pricetag-outline" label="Categoria" value={e.category_name} />
                        <Row icon="calendar-outline" label="Data" value={formatDate(e.expense_date)} />
                        <Row icon="storefront-outline" label="Fornecedor" value={e.supplier} />
                        <Row icon="document-text-outline" label="Fatura" value={e.invoice_number} />
                        <Row icon="time-outline" label="Registada em" value={formatDate(e.created_at)} last />
                    </View>

                    {!e.invoice_number ? (
                        <View style={styles.warn}>
                            <Ionicons name="alert-circle-outline" size={18} color={Colors.goldDark} />
                            <Text style={styles.warnText}>Sem número de fatura. Convém guardar o comprovativo para a prestação de contas.</Text>
                        </View>
                    ) : null}

                    <View style={{ gap: 12, marginTop: 20 }}>
                        <Pressable style={styles.primaryBtn} onPress={() => router.push(`/finance/edit/${e.id}`)}>
                            <Ionicons name="create-outline" size={18} color={Colors.ivory} />
                            <Text style={styles.primaryText}>Corrigir</Text>
                        </Pressable>
                        {canDelete && (
                            <Pressable style={styles.dangerBtn} onPress={confirmDelete} disabled={deleting}>
                                {deleting ? <ActivityIndicator color={Colors.error} /> : (
                                    <>
                                        <Ionicons name="trash-outline" size={18} color={Colors.error} />
                                        <Text style={styles.dangerText}>Apagar</Text>
                                    </>
                                )}
                            </Pressable>
                        )}
                    </View>
                </ScrollView>
            )}
        </View>
    );
}

function Row({ icon, label, value, last }: { icon: any; label: string; value?: string | null; last?: boolean }) {
    return (
        <View style={[styles.row, last && { borderBottomWidth: 0 }]}>
            <Ionicons name={icon} size={18} color={Colors.muted} />
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={[styles.rowValue, !value && { color: "#B5A898", fontWeight: "400" }]}>{value || "—"}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
    muted: { fontSize: 15, color: Colors.muted, textAlign: "center" },
    body: { width: "100%", maxWidth: 620, alignSelf: "center", paddingHorizontal: 20, paddingTop: 20 },
    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 18 },
    label: { fontSize: 13, color: Colors.muted, textAlign: "center" },
    amount: { fontSize: 36, fontWeight: "800", color: Colors.error, textAlign: "center", marginTop: 2 },
    description: { fontSize: 16, fontWeight: "600", color: Colors.ink, textAlign: "center", marginTop: 8 },
    row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#F1ECE4" },
    rowLabel: { width: 100, fontSize: 14, color: Colors.muted },
    rowValue: { flex: 1, fontSize: 15, fontWeight: "600", color: Colors.ink, textAlign: "right" },
    warn: { flexDirection: "row", gap: 8, alignItems: "center", padding: 12, marginTop: 14, borderRadius: 12, backgroundColor: "rgba(201,162,74,0.14)" },
    warnText: { flex: 1, fontSize: 13, color: Colors.ink, lineHeight: 18 },
    primaryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, borderRadius: 14, backgroundColor: Colors.wine, borderBottomWidth: 3, borderBottomColor: Colors.gold },
    primaryText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
    dangerBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, borderRadius: 14, borderWidth: 1.5, borderColor: "#E8C4C1", backgroundColor: "#FDF5F4" },
    dangerText: { color: Colors.error, fontWeight: "700", fontSize: 15 },
});