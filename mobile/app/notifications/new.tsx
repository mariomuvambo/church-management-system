import { useState } from "react";
import {
    View,
    Text,
    TextInput,
    Pressable,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    Switch,
    StyleSheet,
} from "react-native";
import { Stack, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import { sendAnnouncement } from "../../services/notifications";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers } from "../../utils/permissions";
import Colors, { fonts } from "../../theme/colors";
import { ROLE_LABELS, type UserRole } from "../../types/members";
import { ROLE_ORDER } from "../../types/users";

const TITLE_MAX = 120;
const BODY_MAX = 1000;

export default function NewAnnouncementScreen() {
    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user, loading: userLoading } = useCurrentUser();

    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [everyone, setEveryone] = useState(true);
    const [roles, setRoles] = useState<UserRole[]>([]);
    const [alsoEmail, setAlsoEmail] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    const toggleRole = (r: UserRole) =>
        setRoles((list) => (list.includes(r) ? list.filter((x) => x !== r) : [...list, r]));

    const audienceLabel = everyone
        ? "toda a comunidade"
        : roles.length
            ? roles.map((r) => ROLE_LABELS[r]).join(", ")
            : "ninguém selecionado";

    const send = () => {
        if (!title.trim()) {
            setError("Escreva um título para o aviso.");
            return;
        }
        if (!everyone && roles.length === 0) {
            setError("Escolha pelo menos um grupo, ou envie para todos.");
            return;
        }
        setError(null);

        Alert.alert("Enviar aviso?", `Vai ser enviado a ${audienceLabel}.`, [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Enviar",
                onPress: async () => {
                    setSending(true);
                    try {
                        const sent = await sendAnnouncement({
                            title: title.trim(),
                            body: body.trim(),
                            roles: everyone ? [] : roles,
                            send_email: alsoEmail,
                        });
                        Alert.alert(
                            "Aviso enviado",
                            sent === 1 ? "Enviado a 1 pessoa." : `Enviado a ${sent} pessoas.`,
                            [{ text: "OK", onPress: () => router.back() }]
                        );
                    } catch (err: any) {
                        setError(
                            !err?.response
                                ? "Sem ligação ao servidor."
                                : err.response.status === 403
                                    ? "A sua conta não pode enviar avisos."
                                    : "Não foi possível enviar o aviso."
                        );
                    } finally {
                        setSending(false);
                    }
                },
            },
        ]);
    };

    if (!userLoading && !canManageMembers(user?.role)) {
        return (
            <View style={[styles.center, { paddingTop: insets.top }]}>
                <Stack.Screen options={{ headerShown: false }} />
                <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                <Text style={styles.blockedText}>Só a secretaria, o padre ou um administrador pode enviar avisos.</Text>
                <Pressable style={styles.ghost} onPress={() => router.back()}>
                    <Text style={styles.ghostText}>Voltar</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <Stack.Screen options={{ headerShown: false }} />

            <View style={styles.header}>
                <Pressable onPress={() => router.back()} style={styles.back} hitSlop={10} accessibilityLabel="Voltar">
                    <Ionicons name="chevron-back" size={22} color={Colors.ink} />
                </Pressable>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, titleFont]}>Novo aviso</Text>
                    <Text style={styles.subtitle}>Chega ao sino de cada pessoa na app</Text>
                </View>
            </View>

            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
                >
                    {/* ---------- Texto ---------- */}
                    <Text style={styles.section}>Mensagem</Text>
                    <View style={styles.card}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>Título</Text>
                            <Text style={styles.counter}>{title.length}/{TITLE_MAX}</Text>
                        </View>
                        <TextInput
                            value={title}
                            onChangeText={(t) => setTitle(t.slice(0, TITLE_MAX))}
                            placeholder="Ex.: Missa de domingo às 8h00"
                            placeholderTextColor="#B5A898"
                            style={styles.input}
                        />

                        <View style={[styles.labelRow, { marginTop: 14 }]}>
                            <Text style={styles.label}>Texto</Text>
                            <Text style={styles.counter}>{body.length}/{BODY_MAX}</Text>
                        </View>
                        <TextInput
                            value={body}
                            onChangeText={(t) => setBody(t.slice(0, BODY_MAX))}
                            placeholder="Detalhes do aviso (opcional)"
                            placeholderTextColor="#B5A898"
                            multiline
                            textAlignVertical="top"
                            style={[styles.input, styles.textarea]}
                        />
                    </View>

                    {/* ---------- Destinatários ---------- */}
                    <Text style={styles.section}>Para quem</Text>
                    <View style={styles.card}>
                        <Pressable style={styles.option} onPress={() => setEveryone(true)} accessibilityRole="radio" accessibilityState={{ selected: everyone }}>
                            <Ionicons name={everyone ? "radio-button-on" : "radio-button-off"} size={22} color={everyone ? Colors.wine : "#B5A898"} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.optionTitle}>Toda a comunidade</Text>
                                <Text style={styles.optionText}>Todas as contas ativas na app</Text>
                            </View>
                        </Pressable>
                        <Pressable style={styles.option} onPress={() => setEveryone(false)} accessibilityRole="radio" accessibilityState={{ selected: !everyone }}>
                            <Ionicons name={!everyone ? "radio-button-on" : "radio-button-off"} size={22} color={!everyone ? Colors.wine : "#B5A898"} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.optionTitle}>Só alguns grupos</Text>
                                <Text style={styles.optionText}>Por exemplo, só os catequistas</Text>
                            </View>
                        </Pressable>

                        {!everyone && (
                            <View style={styles.chips}>
                                {ROLE_ORDER.map((r) => {
                                    const sel = roles.includes(r);
                                    return (
                                        <Pressable
                                            key={r}
                                            onPress={() => toggleRole(r)}
                                            style={[styles.chip, sel && styles.chipSel]}
                                            accessibilityRole="checkbox"
                                            accessibilityState={{ checked: sel }}
                                        >
                                            {sel && <Ionicons name="checkmark" size={14} color={Colors.ivory} />}
                                            <Text style={[styles.chipText, sel && styles.chipTextSel]}>{ROLE_LABELS[r]}</Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}
                    </View>

                    {/* ---------- Email ---------- */}
                    <View style={[styles.card, styles.emailRow]}>
                        <Ionicons name="mail-outline" size={22} color={Colors.wine} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.optionTitle}>Enviar também por email</Text>
                            <Text style={styles.optionText}>Só para quem ativou os avisos por email</Text>
                        </View>
                        <Switch
                            value={alsoEmail}
                            onValueChange={setAlsoEmail}
                            trackColor={{ false: Colors.line, true: Colors.gold }}
                            thumbColor={alsoEmail ? Colors.wine : "#f4f3f4"}
                            accessibilityLabel="Enviar também por email"
                        />
                    </View>

                    {/* ---------- Pré-visualização ---------- */}
                    <Text style={styles.section}>Como vai aparecer</Text>
                    <View style={styles.preview}>
                        <View style={styles.previewIcon}>
                            <Ionicons name="megaphone-outline" size={20} color={Colors.ivory} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.previewTitle} numberOfLines={1}>
                                {title.trim() || "Título do aviso"}
                            </Text>
                            <Text style={styles.previewBody} numberOfLines={3}>
                                {body.trim() || "O texto do aviso aparece aqui."}
                            </Text>
                        </View>
                    </View>

                    {error ? <Text style={styles.error}>{error}</Text> : null}

                    <Pressable
                        onPress={send}
                        disabled={sending}
                        style={({ pressed }) => [styles.submit, pressed && { opacity: 0.9 }, sending && { opacity: 0.8 }]}
                    >
                        {sending ? (
                            <ActivityIndicator color={Colors.ivory} />
                        ) : (
                            <>
                                <Ionicons name="paper-plane-outline" size={20} color={Colors.ivory} />
                                <Text style={styles.submitText}>Enviar aviso</Text>
                            </>
                        )}
                    </Pressable>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, backgroundColor: Colors.ivory },
    blockedText: { fontSize: 15, color: Colors.muted, textAlign: "center", marginTop: 12, maxWidth: 300 },
    ghost: {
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

    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.line,
    },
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
    title: { fontSize: 26, color: Colors.ink },
    subtitle: { fontSize: 13, color: Colors.muted },

    content: { width: "100%", maxWidth: 680, alignSelf: "center", paddingHorizontal: 20 },
    section: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginTop: 22, marginBottom: 8, marginLeft: 4 },
    card: {
        backgroundColor: Colors.white,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: 16,
    },
    labelRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
    label: { fontSize: 13, fontWeight: "600", color: Colors.ink },
    counter: { fontSize: 12, color: Colors.muted },
    input: {
        minHeight: 50,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: "#FFFEFB",
        fontSize: 16,
        color: Colors.ink,
    },
    textarea: { minHeight: 120 },

    emailRow: { marginTop: 16, flexDirection: "row", alignItems: "center", gap: 12 },
    option: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
    optionTitle: { fontSize: 15, fontWeight: "700", color: Colors.ink },
    optionText: { fontSize: 13, color: Colors.muted },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10, paddingLeft: 34 },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.line,
        backgroundColor: "#FFFEFB",
    },
    chipSel: { backgroundColor: Colors.wine, borderColor: Colors.wine },
    chipText: { fontSize: 14, fontWeight: "600", color: Colors.muted },
    chipTextSel: { color: Colors.ivory },

    preview: {
        flexDirection: "row",
        gap: 12,
        padding: 14,
        borderRadius: 16,
        backgroundColor: "#FFFDF7",
        borderWidth: 1,
        borderColor: "rgba(201,162,74,0.6)",
    },
    previewIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.wine,
    },
    previewTitle: { fontSize: 15, fontWeight: "800", color: Colors.ink },
    previewBody: { fontSize: 14, color: Colors.muted, marginTop: 3, lineHeight: 20 },

    error: { color: Colors.error, fontSize: 14, textAlign: "center", marginTop: 16 },
    submit: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 56,
        marginTop: 20,
        borderRadius: 16,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
    },
    submitText: { color: Colors.ivory, fontSize: 17, fontWeight: "700" },
});
