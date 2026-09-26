import { useState, type ReactNode } from "react";
import {
    View,
    Text,
    TextInput,
    Pressable,
    ActivityIndicator,
    StyleSheet,
    type TextInputProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { parseMoney } from "../../utils/format";
import Colors from "../../theme/colors";

// Peças comuns dos formulários. Assim todos têm o mesmo aspeto
// e uma correção aqui chega a todos.

export function FormBanner({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <View style={styles.banner}>
            <Ionicons name="alert-circle-outline" size={18} color={Colors.error} />
            <Text style={styles.bannerText}>{message}</Text>
        </View>
    );
}

export function FormSection({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
    return (
        <View style={styles.section}>
            <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>{title}</Text>
                {hint ? <Text style={styles.hint}>{hint}</Text> : null}
            </View>
            <View style={styles.card}>{children}</View>
        </View>
    );
}

export function Field({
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
        <View style={style}>
            <Text style={styles.label}>
                {label}
                {required ? <Text style={{ color: Colors.error }}> *</Text> : null}
                {hint ? <Text style={styles.hint}> · {hint}</Text> : null}
            </Text>
            {children}
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
}

export function FormInput({
    icon,
    hasError,
    style,
    wrapStyle,
    multiline,
    ...rest
}: TextInputProps & { icon?: keyof typeof Ionicons.glyphMap; hasError?: boolean; wrapStyle?: object }) {
    const [focused, setFocused] = useState(false);
    return (
        <View
            style={[
                styles.inputWrap,
                multiline && { alignItems: "flex-start", paddingVertical: 12 },
                focused && styles.inputFocused,
                hasError && styles.inputError,
                wrapStyle,
            ]}
        >
            {icon ? <Ionicons name={icon} size={18} color={focused ? Colors.goldDark : Colors.muted} /> : null}
            <TextInput
                placeholderTextColor="#B5A898"
                style={[styles.input, multiline && { paddingVertical: 0, minHeight: 44 }, style]}
                multiline={multiline}
                textAlignVertical={multiline ? "top" : "center"}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                {...rest}
            />
        </View>
    );
}

/** Campo grande de valor em meticais. Aceita "1500", "1 500,50" ou "1500.50". */
export function AmountInput({
    value,
    onChangeText,
    hasError,
}: {
    value: string;
    onChangeText: (t: string) => void;
    hasError?: boolean;
}) {
    const parsed = parseMoney(value);
    return (
        <View>
            <View style={[styles.amountWrap, hasError && styles.inputError]}>
                <TextInput
                    value={value}
                    onChangeText={(t) => onChangeText(t.replace(/[^\d.,\s]/g, ""))}
                    placeholder="0,00"
                    placeholderTextColor="#D3C7B5"
                    keyboardType="decimal-pad"
                    style={styles.amountInput}
                    accessibilityLabel="Valor em meticais"
                />
                <Text style={styles.currency}>MT</Text>
            </View>
            {parsed && !hasError ? (
                <Text style={styles.preview}>
                    {Number(parsed).toLocaleString("pt-PT", { minimumFractionDigits: 2 })} meticais
                </Text>
            ) : null}
        </View>
    );
}

export function ChoiceChips<T extends string | number>({
    options,
    value,
    onChange,
}: {
    options: { value: T; label: string }[];
    value: T | null;
    onChange: (v: T) => void;
}) {
    return (
        <View style={styles.chips}>
            {options.map((o) => {
                const sel = o.value === value;
                return (
                    <Pressable
                        key={String(o.value)}
                        onPress={() => onChange(o.value)}
                        style={[styles.chip, sel && styles.chipOn]}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: sel }}
                    >
                        <Text style={[styles.chipText, sel && styles.chipTextOn]}>{o.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

export function SubmitButton({ label, onPress, loading }: { label: string; onPress: () => void; loading?: boolean }) {
    return (
        <Pressable
            onPress={onPress}
            disabled={loading}
            style={({ pressed }) => [styles.submit, pressed && { opacity: 0.9 }, loading && { opacity: 0.8 }]}
            accessibilityRole="button"
        >
            {loading ? (
                <ActivityIndicator color={Colors.ivory} />
            ) : (
                <>
                    <Ionicons name="checkmark-circle-outline" size={20} color={Colors.ivory} />
                    <Text style={styles.submitText}>{label}</Text>
                </>
            )}
        </Pressable>
    );
}

/** Lê os erros que o Django devolve ({campo: ["mensagem"]}) num objeto simples. */
export function apiErrors<K extends string>(err: any, fields: K[]): Partial<Record<K | "general", string>> {
    const res = err?.response;
    if (!res) return { general: "Sem ligação ao servidor. Verifique a internet e tente de novo." } as any;
    if (res.status === 403) return { general: res.data?.detail ?? "A sua conta não tem permissão para isto." } as any;
    const pick = (v: unknown) => (Array.isArray(v) ? String(v[0]) : v ? String(v) : undefined);
    const out: Partial<Record<K | "general", string>> = {};
    fields.forEach((f) => (out[f] = pick(res.data?.[f])));
    out.general = pick(res.data?.detail) ?? pick(res.data?.non_field_errors);
    if (!Object.values(out).some(Boolean)) out.general = "O servidor não aceitou os dados. Tente de novo.";
    return out;
}

const styles = StyleSheet.create({
    banner: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginTop: 16, borderRadius: 12, backgroundColor: "#FBEAEA" },
    bannerText: { flex: 1, fontSize: 14, color: Colors.error },
    section: { marginTop: 20 },
    sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8, marginHorizontal: 4 },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: Colors.wine },
    hint: { fontSize: 12, fontWeight: "400", color: Colors.muted },
    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 16, gap: 16 },
    label: { fontSize: 13, fontWeight: "600", color: Colors.ink, marginBottom: 6 },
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
    inputFocused: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    inputError: { borderColor: Colors.error },
    input: { flex: 1, fontSize: 16, color: Colors.ink, paddingVertical: 12 },

    amountWrap: {
        flexDirection: "row",
        alignItems: "center",
        height: 64,
        paddingHorizontal: 16,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.gold,
        backgroundColor: "#FFFDF7",
    },
    amountInput: { flex: 1, fontSize: 30, fontWeight: "800", color: Colors.ink },
    currency: { fontSize: 18, fontWeight: "800", color: Colors.goldDark },
    preview: { fontSize: 13, color: Colors.muted, marginTop: 6 },

    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: Colors.line, backgroundColor: "#FFFEFB" },
    chipOn: { backgroundColor: Colors.wine, borderColor: Colors.wine },
    chipText: { fontSize: 15, fontWeight: "600", color: Colors.muted },
    chipTextOn: { color: Colors.ivory },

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