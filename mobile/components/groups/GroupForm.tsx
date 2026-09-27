import { useEffect, useMemo, useState, type ReactNode } from "react";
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
import type { Group, GroupInput } from "../../services/groups";

type Errors = Partial<Record<"name" | "description" | "meeting_info" | "general", string>>;

type Props = {
    initial?: Group | null;
    submitLabel: string;
    onSubmit: (data: GroupInput) => Promise<void>;
    onDirtyChange?: (dirty: boolean) => void;
};

export default function GroupForm({ initial, submitLabel, onSubmit, onDirtyChange }: Props) {
    const start = useMemo(
        () => ({
            name: initial?.name ?? "",
            description: initial?.description ?? "",
            meeting_info: initial?.meeting_info ?? "",
            active: initial?.active ?? true,
        }),
        [initial]
    );

    const [f, setF] = useState(start);
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        onDirtyChange?.(JSON.stringify(f) !== JSON.stringify(start));
    }, [f, start, onDirtyChange]);

    const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) => {
        setF((prev) => ({ ...prev, [key]: value }));
        if ((errors as any)[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    };

    const submit = async () => {
        if (!f.name.trim()) {
            setErrors({ name: "Indique o nome do grupo." });
            return;
        }
        setSaving(true);
        setErrors({});
        try {
            await onSubmit({
                name: f.name.trim(),
                description: f.description.trim() || null,
                meeting_info: f.meeting_info.trim() || null,
                active: f.active,
            });
        } catch (err: any) {
            const res = err?.response;
            const pick = (v: unknown) => (Array.isArray(v) ? String(v[0]) : v ? String(v) : undefined);
            if (!res) setErrors({ general: "Sem ligação ao servidor. Verifique a internet e tente de novo." });
            else if (res.status === 403) setErrors({ general: "A sua conta não tem permissão para gerir grupos." });
            else
                setErrors({
                    name: pick(res.data?.name),
                    description: pick(res.data?.description),
                    meeting_info: pick(res.data?.meeting_info),
                    general: pick(res.data?.detail),
                });
        } finally {
            setSaving(false);
        }
    };

    return (
        <View>
            {errors.general ? (
                <View style={styles.banner}>
                    <Ionicons name="alert-circle-outline" size={18} color={Colors.error} />
                    <Text style={styles.bannerText}>{errors.general}</Text>
                </View>
            ) : null}

            <Section title="O grupo">
                <Box label="Nome" required error={errors.name}>
                    <Input
                        icon="people-outline"
                        value={f.name}
                        onChangeText={(t) => set("name", t)}
                        placeholder="Ex.: Coro paroquial"
                        hasError={!!errors.name}
                    />
                </Box>
                <Box label="Quando e onde se reúne" error={errors.meeting_info}>
                    <Input
                        icon="time-outline"
                        value={f.meeting_info}
                        onChangeText={(t) => set("meeting_info", t)}
                        placeholder="Ex.: Sábados às 15h00, no salão"
                    />
                </Box>
                <Box label="Descrição" error={errors.description}>
                    <Input
                        value={f.description}
                        onChangeText={(t) => set("description", t)}
                        placeholder="Para que serve o grupo e quem se pode juntar"
                        multiline
                        style={{ minHeight: 100 }}
                    />
                </Box>
            </Section>

            <Section title="Estado">
                <View style={styles.switchRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.switchLabel}>Grupo ativo</Text>
                        <Text style={styles.switchHint}>
                            {f.active
                                ? "Aparece a todos e aceita novos membros."
                                : "Fica escondido dos membros e não aceita inscrições."}
                        </Text>
                    </View>
                    <Switch
                        value={f.active}
                        onValueChange={(v) => set("active", v)}
                        trackColor={{ false: Colors.line, true: Colors.gold }}
                        thumbColor={f.active ? Colors.wine : "#f4f3f4"}
                    />
                </View>
            </Section>

            <Pressable
                onPress={submit}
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

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.card}>{children}</View>
        </View>
    );
}

function Box({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
    return (
        <View>
            <Text style={styles.label}>
                {label}
                {required ? <Text style={{ color: Colors.error }}> *</Text> : null}
            </Text>
            {children}
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
}

function Input({ icon, hasError, style, multiline, ...rest }: TextInputProps & { icon?: keyof typeof Ionicons.glyphMap; hasError?: boolean }) {
    const [focused, setFocused] = useState(false);
    return (
        <View
            style={[
                styles.inputWrap,
                multiline && { alignItems: "flex-start", paddingVertical: 12 },
                focused && styles.inputFocused,
                hasError && styles.inputError,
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

const styles = StyleSheet.create({
    banner: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginTop: 16, borderRadius: 12, backgroundColor: "#FBEAEA" },
    bannerText: { flex: 1, fontSize: 14, color: Colors.error },
    section: { marginTop: 20 },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginBottom: 8, marginLeft: 4 },
    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 16, gap: 14 },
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
    switchRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    switchLabel: { fontSize: 15, fontWeight: "600", color: Colors.ink },
    switchHint: { fontSize: 13, color: Colors.muted, marginTop: 2 },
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