import { useState } from "react";
import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
import { Stack, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import GoogleButton from "../components/auth/GoogleButton";

import ScreenHero from "../components/layout/ScreenHero";
import { apiErrors, Field, FormBanner, FormInput, FormSection, SubmitButton } from "../components/forms/FormKit";
import { signup } from "../services/accessRequests";
import Colors from "../theme/colors";

type F = "first_name" | "last_name" | "email" | "password" | "phone" | "note";
type Errors = Partial<Record<F | "confirm" | "general", string>>;

export default function SignupScreen() {
    const insets = useSafeAreaInsets();
    const [f, setF] = useState({ first_name: "", last_name: "", email: "", password: "", confirm: "", phone: "", note: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);
    const [done, setDone] = useState<string | null>(null);

    const set = (k: keyof typeof f, v: string) => {
        setF((p) => ({ ...p, [k]: v }));
        if ((errors as any)[k]) setErrors((e) => ({ ...e, [k]: undefined }));
    };

    const submit = async () => {
        const e: Errors = {};
        if (!f.first_name.trim()) e.first_name = "Escreva o primeiro nome.";
        if (!f.last_name.trim()) e.last_name = "Escreva o apelido.";
        if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Escreva um email válido.";
        if (f.password.length < 8) e.password = "A senha precisa de pelo menos 8 caracteres.";
        if (f.password !== f.confirm) e.confirm = "As duas senhas não são iguais.";
        if (Object.keys(e).length) return setErrors(e);

        setSaving(true);
        setErrors({});
        try {
            const r = await signup({
                first_name: f.first_name.trim(),
                last_name: f.last_name.trim(),
                email: f.email.trim().toLowerCase(),
                password: f.password,
                phone: f.phone.trim(),
                note: f.note.trim(),
            });
            setDone(r.detail);
        } catch (err: any) {
            if (err?.response?.status === 429) {
                setErrors({ general: "Muitas tentativas seguidas. Espere um minuto e tente de novo." });
            } else {
                setErrors(apiErrors(err, ["first_name", "last_name", "email", "password", "phone", "note"]));
            }
        } finally {
            setSaving(false);
        }
    };

    // ---------- Pedido enviado ----------
    if (done) {
        return (
            <View style={styles.screen}>
                <Stack.Screen options={{ headerShown: false }} />
                <ScreenHero title="Pedido enviado" back={() => router.replace("/login")} showBell={false} />
                <View style={styles.doneBody}>
                    <View style={styles.doneIcon}>
                        <Ionicons name="hourglass-outline" size={38} color={Colors.goldDark} />
                    </View>
                    <Text style={styles.doneTitle}>Agora é só esperar</Text>
                    <Text style={styles.doneText}>{done}</Text>
                    <View style={styles.steps}>
                        <Step n={1} text="A secretaria recebe o seu pedido." />
                        <Step n={2} text="Quando for aprovado, recebe um email." />
                        <Step n={3} text={`Entra na app com ${f.email.trim().toLowerCase()} e a sua senha.`} />
                    </View>
                    <Pressable style={styles.primaryBtn} onPress={() => router.replace("/login")}>
                        <Text style={styles.primaryText}>Voltar ao início</Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    // ---------- Formulário ----------
    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero title="Criar conta" subtitle="O pedido é aprovado pela secretaria" back showBell={false} />

            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
                <ScrollView
                    contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 32 }]}
                    keyboardShouldPersistTaps="handled"
                >
                    <FormBanner message={errors.general} />

                    <FormSection title="Quem é">
                        <Field label="Primeiro nome" required error={errors.first_name}>
                            <FormInput icon="person-outline" value={f.first_name} onChangeText={(t) => set("first_name", t)} placeholder="Ex.: Rita" autoCapitalize="words" hasError={!!errors.first_name} />
                        </Field>
                        <Field label="Apelido" required error={errors.last_name}>
                            <FormInput icon="person-outline" value={f.last_name} onChangeText={(t) => set("last_name", t)} placeholder="Ex.: Sitoe" autoCapitalize="words" hasError={!!errors.last_name} />
                        </Field>
                        <Field label="Telefone" hint="opcional" error={errors.phone}>
                            <FormInput icon="call-outline" value={f.phone} onChangeText={(t) => set("phone", t)} placeholder="84 123 4567" keyboardType="phone-pad" />
                        </Field>
                    </FormSection>

                    <FormSection title="Acesso">
                        <Field label="Email" required error={errors.email}>
                            <FormInput icon="mail-outline" value={f.email} onChangeText={(t) => set("email", t)} placeholder="o.seu@email.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} hasError={!!errors.email} />
                        </Field>
                        <Field label="Senha" required hint="mínimo 8 caracteres" error={errors.password}>
                            <FormInput icon="lock-closed-outline" value={f.password} onChangeText={(t) => set("password", t)} secureTextEntry={!showPassword} autoCapitalize="none" hasError={!!errors.password} />
                        </Field>
                        <Field label="Repetir a senha" required error={errors.confirm}>
                            <FormInput icon="lock-closed-outline" value={f.confirm} onChangeText={(t) => set("confirm", t)} secureTextEntry={!showPassword} autoCapitalize="none" hasError={!!errors.confirm} />
                        </Field>
                        <Pressable onPress={() => setShowPassword((v) => !v)} style={styles.showPass} hitSlop={8}>
                            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={Colors.goldDark} />
                            <Text style={styles.showPassText}>{showPassword ? "Esconder as senhas" : "Mostrar as senhas"}</Text>
                        </Pressable>
                    </FormSection>

                    <FormSection title="Para a secretaria" hint="opcional">
                        <Field label="Mensagem" error={errors.note}>
                            <FormInput
                                value={f.note}
                                onChangeText={(t) => set("note", t)}
                                placeholder="Ex.: Sou do coro, comunidade de Malhangalene"
                                multiline
                                style={{ minHeight: 70 }}
                            />
                        </Field>
                    </FormSection>

                    <SubmitButton label="Enviar pedido" onPress={submit} loading={saving} />

                                        <GoogleButton
                        label="Pedir acesso com Google"
                        onResult={(r) => {
                            if (r.kind === "loggedIn") router.replace("/(tabs)");
                            else if (r.kind === "pending") setDone(r.message);
                            else if (r.kind === "error") setErrors({ general: r.message });
                        }}
                    />

                    <Pressable onPress={() => router.replace("/login")} style={styles.link}>
                        <Text style={styles.linkText}>Já tenho conta. Entrar</Text>
                    </Pressable>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

function Step({ n, text }: { n: number; text: string }) {
    return (
        <View style={styles.step}>
            <View style={styles.stepN}><Text style={styles.stepNText}>{n}</Text></View>
            <Text style={styles.stepText}>{text}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    body: { width: "100%", maxWidth: 560, alignSelf: "center", paddingHorizontal: 20 },
    showPass: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start" },
    showPassText: { fontSize: 13, fontWeight: "700", color: Colors.goldDark },
    link: { alignItems: "center", paddingVertical: 18 },
    linkText: { fontSize: 15, fontWeight: "700", color: Colors.wine },

    doneBody: { flex: 1, width: "100%", maxWidth: 480, alignSelf: "center", padding: 24, alignItems: "center" },
    doneIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: "rgba(201,162,74,0.16)", alignItems: "center", justifyContent: "center", marginTop: 16 },
    doneTitle: { fontSize: 22, fontWeight: "800", color: Colors.ink, marginTop: 16 },
    doneText: { fontSize: 15, color: Colors.muted, textAlign: "center", marginTop: 8, lineHeight: 21 },
    steps: { alignSelf: "stretch", gap: 12, marginTop: 24, padding: 16, borderRadius: 16, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line },
    step: { flexDirection: "row", alignItems: "center", gap: 12 },
    stepN: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.wine, alignItems: "center", justifyContent: "center" },
    stepNText: { color: Colors.ivory, fontWeight: "800" },
    stepText: { flex: 1, fontSize: 14, color: Colors.ink, lineHeight: 19 },
    primaryBtn: { alignSelf: "stretch", height: 54, marginTop: 24, borderRadius: 16, backgroundColor: Colors.wine, alignItems: "center", justifyContent: "center", borderBottomWidth: 3, borderBottomColor: Colors.gold },
    primaryText: { color: Colors.ivory, fontSize: 16, fontWeight: "700" },
});