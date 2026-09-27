import { useRef, useState } from "react";
import {
    View,
    Text,
    TextInput,
    Pressable,
    ActivityIndicator,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import { activateAccount, forgotPassword, resetPassword } from "../../services/auth";
import Colors, { fonts } from "../../theme/colors";

type Mode = "activate" | "reset";

const COPY: Record<
    Mode,
    { title: string; text: string; icon: "email-open-outline" | "key-variant"; submit: string; passwordLabel: string }
> = {
    activate: {
        title: "Ativar conta",
        text: "Escreva o email e o código do convite que recebeu da paróquia, e escolha a sua senha.",
        icon: "email-open-outline",
        submit: "Ativar e entrar",
        passwordLabel: "Escolha uma senha",
    },
    reset: {
        title: "Nova senha",
        text: "Escreva o código que enviámos para o seu email e escolha uma senha nova.",
        icon: "key-variant",
        submit: "Guardar e entrar",
        passwordLabel: "Senha nova",
    },
};

type Errors = Partial<Record<"email" | "code" | "password" | "confirm" | "general", string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CodeAuthScreen({ mode }: { mode: Mode }) {
    const copy = COPY[mode];
    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const params = useLocalSearchParams<{ email?: string }>();

    const [email, setEmail] = useState(params.email ?? "");
    const [code, setCode] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Errors>({});
    const [resent, setResent] = useState(false);
    const [resending, setResending] = useState(false);

    const codeRef = useRef<TextInput>(null);
    const passwordRef = useRef<TextInput>(null);
    const confirmRef = useRef<TextInput>(null);

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    const submit = async () => {
        const clean = email.trim().toLowerCase();
        const e: Errors = {};
        if (!EMAIL_REGEX.test(clean)) e.email = "Escreva um email válido.";
        if (!/^\d{6}$/.test(code)) e.code = "O código tem 6 números.";
        if (password.length < 8) e.password = "A senha deve ter pelo menos 8 caracteres.";
        else if (confirm !== password) e.confirm = "As duas senhas não são iguais.";
        if (Object.keys(e).length) {
            setErrors(e);
            return;
        }

        setErrors({});
        setLoading(true);
        try {
            const fn = mode === "activate" ? activateAccount : resetPassword;
            await fn(clean, code, password);
            router.replace("/(tabs)");
        } catch (err: any) {
            const res = err?.response;
            if (!res) {
                setErrors({ general: "Sem ligação ao servidor. Verifique a internet e tente de novo." });
            } else if (res.status === 429) {
                setErrors({ general: "Demasiadas tentativas. Aguarde um minuto e tente de novo." });
            } else {
                const body = res.data ?? {};
                const pick = (v: unknown) => (Array.isArray(v) ? String(v[0]) : v ? String(v) : undefined);
                setErrors({
                    email: pick(body.email),
                    code: pick(body.code),
                    password: pick(body.password),
                    general: pick(body.detail) ?? (Object.keys(body).length ? undefined : "Não foi possível concluir. Tente de novo."),
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const resend = async () => {
        const clean = email.trim().toLowerCase();
        if (!EMAIL_REGEX.test(clean)) {
            setErrors({ email: "Escreva o seu email para receber um novo código." });
            return;
        }
        setResending(true);
        try {
            await forgotPassword(clean);
            setResent(true);
            setCode("");
        } catch {
            setErrors({ general: "Não foi possível pedir um novo código. Tente daqui a pouco." });
        } finally {
            setResending(false);
        }
    };

    return (
        <LinearGradient colors={[Colors.wine, Colors.night]} style={styles.flex}>
            <KeyboardAvoidingView
                style={[styles.flex, { paddingTop: insets.top + 12 }]}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <Pressable onPress={() => router.back()} style={styles.back} hitSlop={10} accessibilityLabel="Voltar">
                    <Ionicons name="chevron-back" size={24} color={Colors.ivory} />
                    <Text style={styles.backText}>Voltar</Text>
                </Pressable>

                <ScrollView
                    contentContainerStyle={[styles.center, { paddingBottom: insets.bottom + 24 }]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.card}>
                        <View style={styles.iconCircle}>
                            <MaterialCommunityIcons name={copy.icon} size={30} color={Colors.wine} />
                        </View>
                        <Text style={[styles.title, titleFont]}>{copy.title}</Text>
                        <Text style={styles.text}>{copy.text}</Text>

                        {errors.general ? (
                            <View style={styles.banner}>
                                <Ionicons name="alert-circle-outline" size={18} color={Colors.error} />
                                <Text style={styles.bannerText}>{errors.general}</Text>
                            </View>
                        ) : null}

                        {resent ? (
                            <View style={styles.ok}>
                                <Ionicons name="checkmark-circle-outline" size={18} color="#2F6B4F" />
                                <Text style={styles.okText}>Se a conta existir, enviámos um código novo.</Text>
                            </View>
                        ) : null}

                        <Label text="Email" error={errors.email} />
                        <View style={[styles.inputWrap, errors.email && styles.inputError]}>
                            <Ionicons name="mail-outline" size={20} color={Colors.muted} />
                            <TextInput
                                value={email}
                                onChangeText={setEmail}
                                placeholder="nome@exemplo.com"
                                placeholderTextColor="#B5A898"
                                autoCapitalize="none"
                                autoCorrect={false}
                                keyboardType="email-address"
                                autoComplete="email"
                                returnKeyType="next"
                                onSubmitEditing={() => codeRef.current?.focus()}
                                style={styles.input}
                                editable={!loading}
                            />
                        </View>

                        <Label text="Código de 6 números" error={errors.code} top />
                        <TextInput
                            ref={codeRef}
                            value={code}
                            onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))}
                            placeholder="••••••"
                            placeholderTextColor="#D3C7B5"
                            keyboardType="number-pad"
                            autoComplete="one-time-code"
                            textContentType="oneTimeCode"
                            maxLength={6}
                            returnKeyType="next"
                            onSubmitEditing={() => passwordRef.current?.focus()}
                            style={[styles.codeInput, errors.code && styles.inputError]}
                            editable={!loading}
                            accessibilityLabel="Código de 6 números"
                        />

                        <Label text={copy.passwordLabel} error={errors.password} top />
                        <View style={[styles.inputWrap, errors.password && styles.inputError]}>
                            <Ionicons name="lock-closed-outline" size={20} color={Colors.muted} />
                            <TextInput
                                ref={passwordRef}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Pelo menos 8 caracteres"
                                placeholderTextColor="#B5A898"
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                                autoComplete="new-password"
                                textContentType="newPassword"
                                returnKeyType="next"
                                onSubmitEditing={() => confirmRef.current?.focus()}
                                style={styles.input}
                                editable={!loading}
                            />
                            <Pressable
                                onPress={() => setShowPassword((v) => !v)}
                                hitSlop={12}
                                accessibilityLabel={showPassword ? "Ocultar senha" : "Mostrar senha"}
                            >
                                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={Colors.muted} />
                            </Pressable>
                        </View>

                        <Label text="Repita a senha" error={errors.confirm} top />
                        <View style={[styles.inputWrap, errors.confirm && styles.inputError]}>
                            <Ionicons name="lock-closed-outline" size={20} color={Colors.muted} />
                            <TextInput
                                ref={confirmRef}
                                value={confirm}
                                onChangeText={setConfirm}
                                placeholder="A mesma senha"
                                placeholderTextColor="#B5A898"
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                                returnKeyType="go"
                                onSubmitEditing={submit}
                                style={styles.input}
                                editable={!loading}
                            />
                        </View>

                        <Pressable
                            onPress={submit}
                            disabled={loading}
                            style={({ pressed }) => [styles.button, pressed && { opacity: 0.9 }, loading && { opacity: 0.8 }]}
                            accessibilityRole="button"
                        >
                            {loading ? (
                                <ActivityIndicator color={Colors.ivory} />
                            ) : (
                                <>
                                    <Text style={styles.buttonText}>{copy.submit}</Text>
                                    <Ionicons name="log-in-outline" size={20} color={Colors.ivory} />
                                </>
                            )}
                        </Pressable>

                        {mode === "reset" ? (
                            <Pressable onPress={resend} disabled={resending} style={styles.linkBtn}>
                                {resending ? (
                                    <ActivityIndicator color={Colors.wine} />
                                ) : (
                                    <Text style={styles.link}>Não recebeu? Enviar novo código</Text>
                                )}
                            </Pressable>
                        ) : (
                            <Text style={styles.footnote}>
                                Não recebeu o código ou já expirou? Peça à secretaria paroquial um novo convite.
                            </Text>
                        )}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

function Label({ text, error, top }: { text: string; error?: string; top?: boolean }) {
    return (
        <View style={{ marginTop: top ? 16 : 0, marginBottom: 6 }}>
            <Text style={styles.label}>{text}</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    back: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 2 },
    backText: { color: Colors.ivory, fontSize: 16 },
    center: { flexGrow: 1, justifyContent: "center", padding: 24 },
    card: {
        width: "100%",
        maxWidth: 460,
        alignSelf: "center",
        backgroundColor: Colors.ivory,
        borderRadius: 28,
        padding: 24,
        borderTopWidth: 3,
        borderTopColor: Colors.gold,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignSelf: "center",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(201,162,74,0.18)",
        marginBottom: 14,
    },
    title: { fontSize: 28, color: Colors.ink, textAlign: "center" },
    text: { fontSize: 15, color: Colors.muted, textAlign: "center", lineHeight: 22, marginTop: 6, marginBottom: 20 },

    banner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        padding: 12,
        borderRadius: 12,
        backgroundColor: "#FBEAEA",
        marginBottom: 16,
    },
    bannerText: { flex: 1, fontSize: 14, color: Colors.error },
    ok: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        padding: 12,
        borderRadius: 12,
        backgroundColor: "rgba(47,107,79,0.10)",
        marginBottom: 16,
    },
    okText: { flex: 1, fontSize: 14, color: "#2F6B4F" },

    label: { fontSize: 13, fontWeight: "600", color: Colors.ink },
    error: { fontSize: 13, color: Colors.error, marginTop: 2 },

    inputWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        height: 52,
        paddingHorizontal: 16,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: Colors.white,
    },
    inputError: { borderColor: Colors.error },
    input: { flex: 1, height: "100%", fontSize: 16, color: Colors.ink },
    codeInput: {
        height: 60,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.gold,
        backgroundColor: Colors.white,
        textAlign: "center",
        fontSize: 28,
        fontWeight: "700",
        letterSpacing: 10,
        color: Colors.wine,
    },

    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        height: 56,
        marginTop: 24,
        borderRadius: 16,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
    },
    buttonText: { color: Colors.ivory, fontSize: 17, fontWeight: "700" },
    linkBtn: { alignItems: "center", marginTop: 16, minHeight: 24 },
    link: { color: Colors.wine, fontWeight: "600", fontSize: 14 },
    footnote: { textAlign: "center", color: Colors.muted, fontSize: 13, lineHeight: 19, marginTop: 16 },
});
