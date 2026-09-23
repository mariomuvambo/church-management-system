import { useState } from "react";
import {
    View,
    Text,
    Pressable,
    ActivityIndicator,
    Linking,
    Share,
    StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { inviteMember, type InviteResult } from "../../services/members";
import { formatDate, whatsappUrl } from "../../utils/format";
import Colors from "../../theme/colors";
import type { Member } from "../../types/members";

type Props = {
    member: Member;
    canInvite: boolean;
    onChanged: () => void; // recarrega a ficha depois do convite
};

const STATUS: Record<Member["access_status"], { icon: keyof typeof Ionicons.glyphMap; title: string; color: string }> = {
    none: { icon: "phone-portrait-outline", title: "Sem acesso à app", color: Colors.muted },
    pending: { icon: "hourglass-outline", title: "Convite enviado · a aguardar ativação", color: Colors.goldDark },
    active: { icon: "checkmark-circle", title: "Tem acesso à app", color: "#2F6B4F" },
    disabled: { icon: "close-circle-outline", title: "Conta desativada", color: Colors.error },
};

const inviteMessage = (member: Member, r: InviteResult) =>
    `Olá ${member.first_name}! A paróquia convidou-o(a) para a nossa app.\n\n` +
    `1. Abra a app e toque em «Ativar conta».\n` +
    `2. Email: ${r.email}\n` +
    `3. Código: ${r.code}\n\n` +
    `O código é válido até ${formatDate(r.expires_at)}.`;

export default function MemberAccessCard({ member, canInvite, onChanged }: Props) {
    const [sending, setSending] = useState(false);
    const [result, setResult] = useState<InviteResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const status = STATUS[member.access_status] ?? STATUS.none;
    const wa = whatsappUrl(member.phone);
    const missingEmail = member.access_status === "none" && !member.email;

    const invite = async () => {
        setSending(true);
        setError(null);
        try {
            const r = await inviteMember(member.id);
            setResult(r);
            onChanged();
        } catch (err: any) {
            const body = err?.response?.data;
            const first = body?.email?.[0] ?? body?.detail;
            setError(
                !err?.response
                    ? "Sem ligação ao servidor."
                    : err.response.status === 403
                        ? "A sua conta não pode enviar convites."
                        : first ?? "Não foi possível criar o convite."
            );
        } finally {
            setSending(false);
        }
    };

    return (
        <View style={styles.card}>
            <View style={styles.statusRow}>
                <Ionicons name={status.icon} size={22} color={status.color} />
                <View style={{ flex: 1 }}>
                    <Text style={[styles.statusTitle, { color: status.color }]}>{status.title}</Text>
                    {member.user_email ? <Text style={styles.muted}>{member.user_email}</Text> : null}
                </View>
            </View>

            {/* ---------- Código acabado de gerar ---------- */}
            {result?.code ? (
                <View style={styles.codeBox}>
                    <Text style={styles.codeLabel}>Código de ativação</Text>
                    <Text style={styles.code} selectable>
                        {result.code.slice(0, 3)} {result.code.slice(3)}
                    </Text>
                    <Text style={styles.muted}>
                        Válido até {formatDate(result.expires_at)} ·{" "}
                        {result.email_sent ? "enviado também por email" : "o email não foi enviado"}
                    </Text>

                    <View style={styles.shareRow}>
                        {wa ? (
                            <Pressable
                                style={[styles.shareBtn, styles.whatsapp]}
                                onPress={() =>
                                    Linking.openURL(`${wa}?text=${encodeURIComponent(inviteMessage(member, result))}`)
                                }
                            >
                                <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
                                <Text style={styles.shareTextLight}>WhatsApp</Text>
                            </Pressable>
                        ) : null}
                        <Pressable
                            style={styles.shareBtn}
                            onPress={() => Share.share({ message: inviteMessage(member, result) })}
                        >
                            <Ionicons name="share-outline" size={18} color={Colors.wine} />
                            <Text style={styles.shareText}>Partilhar</Text>
                        </Pressable>
                    </View>
                </View>
            ) : null}

            {error ? <Text style={styles.error}>{error}</Text> : null}

            {/* ---------- Ação ---------- */}
            {canInvite && (member.access_status === "none" || member.access_status === "pending") && (
                <>
                    {missingEmail ? (
                        <Text style={styles.hint}>
                            Para convidar, acrescente primeiro um email à ficha em «Editar dados».
                        </Text>
                    ) : null}
                    <Pressable
                        onPress={invite}
                        disabled={sending || missingEmail || !member.active}
                        style={({ pressed }) => [
                            styles.inviteBtn,
                            (missingEmail || !member.active) && { opacity: 0.45 },
                            pressed && { opacity: 0.9 },
                        ]}
                    >
                        {sending ? (
                            <ActivityIndicator color={Colors.ivory} />
                        ) : (
                            <>
                                <Ionicons name="paper-plane-outline" size={18} color={Colors.ivory} />
                                <Text style={styles.inviteText}>
                                    {member.access_status === "pending" ? "Reenviar convite" : "Convidar para a app"}
                                </Text>
                            </>
                        )}
                    </Pressable>
                    {member.access_status === "pending" && !result ? (
                        <Text style={styles.hint}>Reenviar gera um código novo e anula o anterior.</Text>
                    ) : null}
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.white,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: 16,
        gap: 12,
    },
    statusRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    statusTitle: { fontSize: 15, fontWeight: "700" },
    muted: { fontSize: 13, color: Colors.muted, marginTop: 1 },
    hint: { fontSize: 13, color: Colors.muted, textAlign: "center" },
    error: { fontSize: 14, color: Colors.error },

    codeBox: {
        alignItems: "center",
        padding: 16,
        borderRadius: 14,
        backgroundColor: "rgba(201,162,74,0.12)",
        borderWidth: 1,
        borderColor: "rgba(201,162,74,0.5)",
        gap: 4,
    },
    codeLabel: { fontSize: 13, fontWeight: "600", color: Colors.goldDark },
    code: { fontSize: 36, fontWeight: "800", letterSpacing: 6, color: Colors.wine },
    shareRow: { flexDirection: "row", gap: 10, marginTop: 10 },
    shareBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        height: 42,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: Colors.white,
    },
    whatsapp: { backgroundColor: "#25D366", borderColor: "#25D366" },
    shareText: { fontSize: 14, fontWeight: "700", color: Colors.wine },
    shareTextLight: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },

    inviteBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 50,
        borderRadius: 14,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
    },
    inviteText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
});
