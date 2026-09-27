import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
    View,
    Text,
    TextInput,
    Pressable,
    Switch,
    ActivityIndicator,
    StyleSheet,
    type TextInputProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Colors from "../../theme/colors";
import {
    GENDER_LABELS,
    MARITAL_STATUS_LABELS,
    type Gender,
    type MaritalStatus,
    type Member,
    type MemberInput,
} from "../../types/members";

// ---------- Datas: o utilizador escreve DD/MM/AAAA, a API recebe AAAA-MM-DD ----------

const maskDate = (text: string) => {
    const d = text.replace(/\D/g, "").slice(0, 8);
    if (d.length <= 2) return d;
    if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
    return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

const isoToDisplay = (iso?: string | null) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return y && m && d ? `${d}/${m}/${y}` : "";
};

const displayToIso = (value: string): string | null | "invalid" => {
    if (!value) return null;
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return "invalid";
    const [, dd, mm, yyyy] = match;
    const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    const valid =
        date.getFullYear() === Number(yyyy) &&
        date.getMonth() === Number(mm) - 1 &&
        date.getDate() === Number(dd);
    if (!valid || date > new Date() || Number(yyyy) < 1900) return "invalid";
    return `${yyyy}-${mm}-${dd}`;
};

// ---------- Tipos ----------

type FormState = {
    first_name: string;
    last_name: string;
    gender: Gender | null;
    birth_date: string; // DD/MM/AAAA
    marital_status: MaritalStatus;
    phone: string;
    email: string;
    profession: string;
    address: string;
    notes: string;
    active: boolean;
};

type Errors = Partial<Record<keyof FormState | "general", string>>;

type Props = {
    initial?: Member | null;
    submitLabel: string;
    showActiveToggle?: boolean;
    onSubmit: (data: MemberInput) => Promise<void>;
    onDirtyChange?: (dirty: boolean) => void;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toState = (m?: Member | null): FormState => ({
    first_name: m?.first_name ?? "",
    last_name: m?.last_name ?? "",
    gender: m?.gender ?? null,
    birth_date: isoToDisplay(m?.birth_date),
    marital_status: m?.marital_status ?? "SINGLE",
    phone: m?.phone ?? "",
    email: m?.email ?? "",
    profession: m?.profession ?? "",
    address: m?.address ?? "",
    notes: m?.notes ?? "",
    active: m?.active ?? true,
});

// ---------- Componente ----------

export default function MemberForm({
    initial,
    submitLabel,
    showActiveToggle = false,
    onSubmit,
    onDirtyChange,
}: Props) {
    const initialState = useMemo(() => toState(initial), [initial]);
    const [form, setForm] = useState<FormState>(initialState);
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    const lastNameRef = useRef<TextInput>(null);
    const phoneRef = useRef<TextInput>(null);
    const emailRef = useRef<TextInput>(null);
    const professionRef = useRef<TextInput>(null);

    const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
        if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    };

    // Avisa o ecrã pai depois de renderizar, e não durante
    useEffect(() => {
        onDirtyChange?.(JSON.stringify(form) !== JSON.stringify(initialState));
    }, [form, initialState, onDirtyChange]);

    const validate = (): { data?: MemberInput; errors: Errors } => {
        const e: Errors = {};

        if (!form.first_name.trim()) e.first_name = "Indique o nome próprio.";
        if (!form.last_name.trim()) e.last_name = "Indique o apelido.";
        if (!form.gender) e.gender = "Escolha o género.";

        const iso = displayToIso(form.birth_date);
        if (iso === "invalid") e.birth_date = "Use o formato DD/MM/AAAA com uma data passada.";

        const email = form.email.trim().toLowerCase();
        if (email && !EMAIL_REGEX.test(email)) e.email = "Este email não parece válido.";

        const phoneDigits = form.phone.replace(/\D/g, "");
        if (form.phone && (phoneDigits.length < 9 || phoneDigits.length > 12)) {
            e.phone = "O telefone deve ter 9 dígitos (ex.: 84 123 4567).";
        }

        if (Object.keys(e).length) return { errors: e };

        return {
            errors: {},
            data: {
                first_name: form.first_name.trim(),
                last_name: form.last_name.trim(),
                gender: form.gender as Gender,
                birth_date: iso === "invalid" ? null : iso,
                marital_status: form.marital_status,
                phone: form.phone.trim() || null,
                email: email || null,
                profession: form.profession.trim() || null,
                address: form.address.trim() || null,
                notes: form.notes.trim() || null,
                ...(showActiveToggle ? { active: form.active } : {}),
            },
        };
    };

    const handleSubmit = async () => {
        const { data, errors: e } = validate();
        if (!data) {
            setErrors(e);
            return;
        }

        setSaving(true);
        setErrors({});
        try {
            await onSubmit(data);
        } catch (err: any) {
            // DRF devolve { campo: ["mensagem"] } quando a validação falha
            const body = err?.response?.data;
            if (!err?.response) {
                setErrors({ general: "Sem ligação ao servidor. Verifique a internet e tente de novo." });
            } else if (err.response.status === 403) {
                setErrors({ general: "A sua conta não tem permissão para alterar membros." });
            } else if (body && typeof body === "object") {
                const mapped: Errors = {};
                for (const [key, value] of Object.entries(body)) {
                    const msg = Array.isArray(value) ? String(value[0]) : String(value);
                    if (key in form) mapped[key as keyof FormState] = msg;
                    else mapped.general = msg;
                }
                setErrors(mapped);
            } else {
                setErrors({ general: "O servidor não aceitou os dados. Tente de novo." });
            }
        } finally {
            setSaving(false);
        }
    };

    const errorCount = Object.values(errors).filter(Boolean).length;

    return (
        <View>
            {errors.general ? (
                <View style={styles.banner}>
                    <Ionicons name="alert-circle-outline" size={18} color={Colors.error} />
                    <Text style={styles.bannerText}>{errors.general}</Text>
                </View>
            ) : null}

            {/* ---------- Identificação ---------- */}
            <Section title="Identificação">
                <View style={styles.row}>
                    <Field label="Nome próprio" required error={errors.first_name} style={{ flex: 1 }}>
                        <Input
                            value={form.first_name}
                            onChangeText={(t) => set("first_name", t)}
                            placeholder="Ex.: Ana"
                            autoCapitalize="words"
                            returnKeyType="next"
                            onSubmitEditing={() => lastNameRef.current?.focus()}
                            hasError={!!errors.first_name}
                        />
                    </Field>
                    <Field label="Apelido" required error={errors.last_name} style={{ flex: 1 }}>
                        <Input
                            ref={lastNameRef}
                            value={form.last_name}
                            onChangeText={(t) => set("last_name", t)}
                            placeholder="Ex.: Machava"
                            autoCapitalize="words"
                            returnKeyType="next"
                            hasError={!!errors.last_name}
                        />
                    </Field>
                </View>

                <Field label="Género" required error={errors.gender}>
                    <Segmented
                        options={(Object.keys(GENDER_LABELS) as Gender[]).map((g) => ({
                            value: g,
                            label: GENDER_LABELS[g],
                        }))}
                        value={form.gender}
                        onChange={(g) => set("gender", g)}
                        hasError={!!errors.gender}
                    />
                </Field>

                <Field label="Data de nascimento" error={errors.birth_date} hint="Opcional">
                    <Input
                        icon="calendar-outline"
                        value={form.birth_date}
                        onChangeText={(t) => set("birth_date", maskDate(t))}
                        placeholder="DD/MM/AAAA"
                        keyboardType="number-pad"
                        maxLength={10}
                        hasError={!!errors.birth_date}
                    />
                </Field>

                <Field label="Estado civil">
                    <Chips
                        options={(Object.keys(MARITAL_STATUS_LABELS) as MaritalStatus[]).map((s) => ({
                            value: s,
                            label: MARITAL_STATUS_LABELS[s],
                        }))}
                        value={form.marital_status}
                        onChange={(s) => set("marital_status", s)}
                    />
                </Field>
            </Section>

            {/* ---------- Contactos ---------- */}
            <Section title="Contactos">
                <Field label="Telefone" error={errors.phone}>
                    <Input
                        ref={phoneRef}
                        icon="call-outline"
                        value={form.phone}
                        onChangeText={(t) => set("phone", t)}
                        placeholder="84 123 4567"
                        keyboardType="phone-pad"
                        returnKeyType="next"
                        onSubmitEditing={() => emailRef.current?.focus()}
                        hasError={!!errors.phone}
                    />
                </Field>
                <Field label="Email" error={errors.email}>
                    <Input
                        ref={emailRef}
                        icon="mail-outline"
                        value={form.email}
                        onChangeText={(t) => set("email", t)}
                        placeholder="nome@exemplo.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="next"
                        onSubmitEditing={() => professionRef.current?.focus()}
                        hasError={!!errors.email}
                    />
                </Field>
                <Field label="Morada" error={errors.address}>
                    <Input
                        icon="location-outline"
                        value={form.address}
                        onChangeText={(t) => set("address", t)}
                        placeholder="Bairro, rua, número"
                        multiline
                    />
                </Field>
            </Section>

            {/* ---------- Outros ---------- */}
            <Section title="Outros dados">
                <Field label="Profissão" error={errors.profession}>
                    <Input
                        ref={professionRef}
                        icon="briefcase-outline"
                        value={form.profession}
                        onChangeText={(t) => set("profession", t)}
                        placeholder="Ex.: Professora"
                        autoCapitalize="sentences"
                    />
                </Field>
                <Field label="Notas" error={errors.notes} hint="Visíveis só para a equipa paroquial">
                    <Input
                        value={form.notes}
                        onChangeText={(t) => set("notes", t)}
                        placeholder="Informação útil para a secretaria"
                        multiline
                        style={{ minHeight: 90 }}
                    />
                </Field>

                {showActiveToggle && (
                    <View style={styles.switchRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.switchLabel}>Membro ativo</Text>
                            <Text style={styles.switchHint}>
                                {form.active
                                    ? "Conta nas estatísticas e aparece nas listas."
                                    : "Fica no histórico, mas não conta como ativo."}
                            </Text>
                        </View>
                        <Switch
                            value={form.active}
                            onValueChange={(v) => set("active", v)}
                            trackColor={{ false: Colors.line, true: Colors.gold }}
                            thumbColor={form.active ? Colors.wine : "#f4f3f4"}
                        />
                    </View>
                )}
            </Section>

            {/* ---------- Guardar ---------- */}
            {errorCount > 0 && !errors.general && (
                <Text style={styles.summary}>
                    {errorCount === 1 ? "Corrija o campo assinalado." : `Corrija os ${errorCount} campos assinalados.`}
                </Text>
            )}

            <Pressable
                onPress={handleSubmit}
                disabled={saving}
                style={({ pressed }) => [styles.submit, pressed && { opacity: 0.9 }, saving && { opacity: 0.8 }]}
                accessibilityRole="button"
            >
                {saving ? (
                    <ActivityIndicator color={Colors.ivory} />
                ) : (
                    <>
                        <Ionicons name="checkmark-circle-outline" size={20} color={Colors.ivory} />
                        <Text style={styles.submitText}>{submitLabel}</Text>
                    </>
                )}
            </Pressable>
        </View>
    );
}

// ---------- Peças do formulário ----------

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.sectionCard}>{children}</View>
        </View>
    );
}

function Field({
    label,
    required,
    error,
    hint,
    children,
    style,
}: {
    label: string;
    required?: boolean;
    error?: string;
    hint?: string;
    children: ReactNode;
    style?: object;
}) {
    return (
        <View style={[styles.field, style]}>
            <View style={styles.labelRow}>
                <Text style={styles.label}>
                    {label}
                    {required ? <Text style={{ color: Colors.error }}> *</Text> : null}
                </Text>
                {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
            </View>
            {children}
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
}

type InputProps = TextInputProps & {
    icon?: keyof typeof Ionicons.glyphMap;
    hasError?: boolean;
    ref?: React.Ref<TextInput>;
};

function Input({ icon, hasError, style, ref, multiline, ...rest }: InputProps) {
    const [focused, setFocused] = useState(false);
    return (
        <View
            style={[
                styles.inputWrap,
                multiline && styles.inputWrapMulti,
                focused && styles.inputFocused,
                hasError && styles.inputError,
            ]}
        >
            {icon ? (
                <Ionicons
                    name={icon}
                    size={18}
                    color={focused ? Colors.goldDark : Colors.muted}
                    style={multiline ? { marginTop: 2 } : undefined}
                />
            ) : null}
            <TextInput
                ref={ref}
                placeholderTextColor="#B5A898"
                style={[styles.input, multiline && styles.inputMulti, style]}
                multiline={multiline}
                textAlignVertical={multiline ? "top" : "center"}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                {...rest}
            />
        </View>
    );
}

function Segmented<T extends string>({
    options,
    value,
    onChange,
    hasError,
}: {
    options: { value: T; label: string }[];
    value: T | null;
    onChange: (v: T) => void;
    hasError?: boolean;
}) {
    return (
        <View style={[styles.segmented, hasError && styles.inputError]}>
            {options.map((o) => {
                const selected = o.value === value;
                return (
                    <Pressable
                        key={o.value}
                        onPress={() => onChange(o.value)}
                        style={[styles.segment, selected && styles.segmentSelected]}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                    >
                        <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>{o.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

function Chips<T extends string>({
    options,
    value,
    onChange,
}: {
    options: { value: T; label: string }[];
    value: T;
    onChange: (v: T) => void;
}) {
    return (
        <View style={styles.chips}>
            {options.map((o) => {
                const selected = o.value === value;
                return (
                    <Pressable
                        key={o.value}
                        onPress={() => onChange(o.value)}
                        style={[styles.chip, selected && styles.chipSelected]}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                    >
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{o.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

// ---------- Estilos ----------

const styles = StyleSheet.create({
    banner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        padding: 12,
        marginTop: 16,
        borderRadius: 12,
        backgroundColor: "#FBEAEA",
    },
    bannerText: { flex: 1, fontSize: 14, color: Colors.error },

    section: { marginTop: 20 },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginBottom: 8, marginLeft: 4 },
    sectionCard: {
        backgroundColor: Colors.white,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: 16,
        gap: 16,
    },

    row: { flexDirection: "row", gap: 12, flexWrap: "wrap" },

    field: { minWidth: 140 },
    labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 },
    label: { fontSize: 13, fontWeight: "600", color: Colors.ink },
    hint: { fontSize: 12, color: Colors.muted },
    error: { fontSize: 13, color: Colors.error, marginTop: 6 },

    inputWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        minHeight: 50,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: "#FFFEFB",
    },
    inputWrapMulti: { alignItems: "flex-start", paddingVertical: 12 },
    inputFocused: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    inputError: { borderColor: Colors.error },
    input: { flex: 1, fontSize: 16, color: Colors.ink, paddingVertical: 12 },
    inputMulti: { minHeight: 44, paddingVertical: 0 },

    segmented: {
        flexDirection: "row",
        padding: 4,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: "#F7F1E6",
    },
    segment: { flex: 1, height: 42, borderRadius: 9, alignItems: "center", justifyContent: "center" },
    segmentSelected: { backgroundColor: Colors.wine },
    segmentText: { fontSize: 15, fontWeight: "600", color: Colors.muted },
    segmentTextSelected: { color: Colors.ivory },

    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.line,
        backgroundColor: "#FFFEFB",
    },
    chipSelected: { backgroundColor: Colors.wine, borderColor: Colors.wine },
    chipText: { fontSize: 14, fontWeight: "600", color: Colors.muted },
    chipTextSelected: { color: Colors.ivory },

    switchRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 4 },
    switchLabel: { fontSize: 15, fontWeight: "600", color: Colors.ink },
    switchHint: { fontSize: 13, color: Colors.muted, marginTop: 2 },

    summary: { marginTop: 20, textAlign: "center", fontSize: 14, color: Colors.error },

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
