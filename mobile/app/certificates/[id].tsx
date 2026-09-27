import { useCallback, useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert, Linking, Share, StyleSheet } from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHero from "../../components/layout/ScreenHero";
import {
    CERTIFICATE_META,
    deleteCertificate,
    getCertificate,
    getCertificateDownloadLink,
    type Certificate,
} from "../../services/certificates";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canDeleteMembers, isParishStaff } from "../../utils/permissions";
import { formatDate } from "../../utils/format";
import Colors from "../../theme/colors";

export default function CertificateDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const certId = Number(id);
    const insets = useSafeAreaInsets();
    const { user } = useCurrentUser();
    const staff = isParishStaff(user?.role);
    const canDelete = canDeleteMembers(user?.role);

    const [c, setC] = useState<Certificate | null>(null);
    const [loading, setLoading] = useState(true);
    const [opening, setOpening] = useState(false);

    const load = useCallback(async () => {
        try {
            setC(await getCertificate(certId));
        } catch {
            setC(null);
        } finally {
            setLoading(false);
        }
    }, [certId]);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const openPdf = async () => {
        if (!c) return;
        setOpening(true);
        try {
            // O servidor dá um link válido 5 minutos; o navegador do telemóvel mostra o PDF
            const url = await getCertificateDownloadLink(c.id);
            await Linking.openURL(url);
        } catch (err: any) {
            Alert.alert("Não foi possível abrir", err?.response?.data?.detail ?? "Verifique a ligação e tente de novo.");
        } finally {
            setOpening(false);
        }
    };

    const shareVerification = () => {
        if (!c) return;
        const meta = CERTIFICATE_META[c.certificate_type];
        Share.share({
            message:
                `${meta.label} de ${c.member_name}\n` +
                `Código de verificação: ${c.verification_code}\n` +
                `Confirme a autenticidade em: ${c.verify_url}`,
        });
    };

    const confirmDelete = () => {
        if (!c) return;
        Alert.alert(
            "Anular certidão?",
            `A certidão ${c.verification_code} deixa de ser válida: quem ler o QR vai ver "Certidão não encontrada".`,
            [
                { text: "Voltar", style: "cancel" },
                {
                    text: "Anular",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteCertificate(c.id);
                            router.back();
                        } catch (err: any) {
                            Alert.alert("Não foi anulada", err?.response?.data?.detail ?? "Tente de novo.");
                        }
                    },
                },
            ]
        );
    };

    const meta = c ? CERTIFICATE_META[c.certificate_type] : null;

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero title={meta?.label ?? "Certidão"} subtitle={c?.member_name} back showBell={false} />

            {loading ? (
                <ActivityIndicator style={{ marginTop: 48 }} size="large" color={Colors.wine} />
            ) : !c || !meta ? (
                <View style={styles.center}>
                    <Ionicons name="document-outline" size={40} color={Colors.muted} />
                    <Text style={styles.muted}>Certidão não encontrada, ou não tem acesso a ela.</Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 32 }]}>
                    {/* ---------- O documento ---------- */}
                    <View style={styles.doc}>
                        <View style={[styles.docIcon, { backgroundColor: meta.color }]}>
                            <MaterialCommunityIcons name={meta.icon as any} size={30} color="#FFFFFF" />
                        </View>
                        <Text style={styles.docType}>{meta.label.toUpperCase()}</Text>
                        <Text style={styles.docName}>{c.member_name}</Text>
                        <Text style={styles.docCode}>{c.member_code}</Text>

                        <View style={styles.divider} />

                        {c.sacrament_date ? <Row label="Data do sacramento" value={formatDate(c.sacrament_date)} /> : null}
                        <Row label="Emitida em" value={formatDate(c.issue_date)} />
                        {c.issued_by_name && staff ? <Row label="Emitida por" value={c.issued_by_name} /> : null}
                        {c.observations ? <Row label="Observações" value={c.observations} /> : null}

                        <View style={styles.verify}>
                            <Text style={styles.verifyLabel}>Código de verificação</Text>
                            <Text style={styles.verifyCode} selectable>{c.verification_code}</Text>
                        </View>
                    </View>

                    {/* ---------- Ações ---------- */}
                    <Pressable style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]} onPress={openPdf} disabled={opening}>
                        {opening ? (
                            <ActivityIndicator color={Colors.ivory} />
                        ) : (
                            <>
                                <Ionicons name="document-text-outline" size={20} color={Colors.ivory} />
                                <Text style={styles.primaryText}>Abrir PDF</Text>
                            </>
                        )}
                    </Pressable>
                    <Text style={styles.note}>Abre no navegador do telemóvel, onde pode guardar, imprimir ou partilhar.</Text>

                    <Pressable style={({ pressed }) => [styles.ghostBtn, pressed && { opacity: 0.9 }]} onPress={shareVerification}>
                        <Ionicons name="shield-checkmark-outline" size={18} color={Colors.wine} />
                        <Text style={styles.ghostText}>Partilhar link de verificação</Text>
                    </Pressable>

                    {canDelete && (
                        <Pressable style={styles.dangerBtn} onPress={confirmDelete}>
                            <Ionicons name="close-circle-outline" size={18} color={Colors.error} />
                            <Text style={styles.dangerText}>Anular certidão</Text>
                        </Pressable>
                    )}
                </ScrollView>
            )}
        </View>
    );
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.row}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
    muted: { fontSize: 14, color: Colors.muted, textAlign: "center" },
    body: { width: "100%", maxWidth: 560, alignSelf: "center", paddingHorizontal: 20, paddingTop: 20 },

    doc: {
        alignItems: "center",
        padding: 22,
        borderRadius: 22,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
        borderTopWidth: 4,
        borderTopColor: Colors.gold,
        elevation: 3,
        shadowColor: Colors.night,
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
    },
    docIcon: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: Colors.gold },
    docType: { fontSize: 13, fontWeight: "800", color: Colors.goldDark, letterSpacing: 1, marginTop: 14 },
    docName: { fontSize: 24, fontWeight: "800", color: Colors.ink, textAlign: "center", marginTop: 4 },
    docCode: { fontSize: 13, color: Colors.muted, marginTop: 2 },
    divider: { alignSelf: "stretch", borderBottomWidth: 1.5, borderStyle: "dashed", borderColor: Colors.line, marginVertical: 16 },
    row: { alignSelf: "stretch", flexDirection: "row", gap: 12, paddingVertical: 8 },
    rowLabel: { width: 130, fontSize: 14, color: Colors.muted },
    rowValue: { flex: 1, fontSize: 15, fontWeight: "600", color: Colors.ink, textAlign: "right" },
    verify: { alignSelf: "stretch", alignItems: "center", marginTop: 14, padding: 12, borderRadius: 14, backgroundColor: "rgba(201,162,74,0.12)" },
    verifyLabel: { fontSize: 12, color: Colors.muted },
    verifyCode: { fontSize: 22, fontWeight: "800", color: Colors.wine, letterSpacing: 3, marginTop: 2 },

    primaryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 56, marginTop: 20, borderRadius: 16, backgroundColor: Colors.wine, borderBottomWidth: 3, borderBottomColor: Colors.gold },
    primaryText: { color: Colors.ivory, fontWeight: "700", fontSize: 16 },
    note: { fontSize: 12, color: Colors.muted, textAlign: "center", marginTop: 8 },
    ghostBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, marginTop: 14, borderRadius: 14, borderWidth: 2, borderColor: Colors.gold, backgroundColor: "rgba(201,162,74,0.10)" },
    ghostText: { color: Colors.wine, fontWeight: "700", fontSize: 15 },
    dangerBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, marginTop: 24, borderRadius: 14, borderWidth: 1.5, borderColor: "#E8C4C1", backgroundColor: "#FDF5F4" },
    dangerText: { color: Colors.error, fontWeight: "700", fontSize: 15 },
});