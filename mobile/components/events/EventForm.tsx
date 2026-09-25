import { useEffect, useMemo, useState, type ReactNode } from "react";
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

import { maskDate, maskTime, splitIso, toIsoDateTime } from "../../utils/dates";
import Colors from "../../theme/colors";
import {
    STATUS_META,
    STATUS_ORDER,
    type EventInput,
    type EventStatus,
    type ParishEvent,
} from "../../services/events";

type Field = "title" | "location" | "organizer" | "start" | "end" | "status" | "description";
type Errors = Partial<Record<Field | "general", string>>;

type Props = {
    initial?: ParishEvent | null;
    submitLabel: string;
    onSubmit: (data: EventInput) => Promise<void>;
    onDirtyChange?: (dirty: boolean) => void;
};

export default function EventForm({ initial, submitLabel, onSubmit, onDirtyChange }: Props) {
    const start = useMemo(() => {
        const s = splitIso(initial?.start_date);
        const e = splitIso(initial?.end_date);
        return {
            title: initial?.title ?? "",
            location: initial?.location ?? "",
            organizer: initial?.organizer ?? "",
            startDate: s.date,
            startTime: s.time,
            endDate: e.date,
            endTime: e.time,
            status: (initial?.status ?? "PLANNED") as EventStatus,
            description: initial?.description ?? "",
        };
    }, [initial]);

    const [f, setF] = useState(start);
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        onDirtyChange?.(JSON.stringify(f) !== JSON.stringify(start));
    }, [f, start, onDirtyChange]);

    const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K], err?: Field) => {
        setF((prev) => ({ ...prev, [key]: value }));
        if (err && errors[err]) setErrors((e) => ({ ...e, [err]: undefined }));
    };

    const submit = async () => {
        const e: Errors = {};
        if (!f.title.trim()) e.title = "Indique o título do evento.";
        if (!f.location.trim()) e.location = "Indique o local.";

        const startIso = toIsoDateTime(f.startDate, f.startTime);
        if (startIso === "invalid") e.start = "Indique a data (DD/MM/AAAA) e a hora (HH:MM) de início.";

        // Sem fim indicado: o evento dura 2 horas
        let endIso: string | "invalid";
        if (!f.endDate && !f.endTime && startIso !== "invalid") {
            endIso = new Date(new Date(startIso).getTime() + 2 * 3600_000).toISOString();
        } else {
            endIso = toIsoDateTime(f.endDate || f.startDate, f.endTime);
            if (endIso === "invalid") e.end = "Indique a data e a hora do fim, ou deixe ambas vazias.";
        }
        if (!e.start && !e.end && new Date(endIso).getTime() <= new Date(startIso).getTime()) {
            e.end = "O fim tem de ser depois do início.";
        }

        if (Object.keys(e).length) {
            setErrors(e);
            return;
        }

        setSaving(true);
        setErrors({});
        try {
            await onSubmit({
                title: f.title.trim(),
                location: f.location.trim(),
                organizer: f.organizer.trim() || null,
                start_date: startIso as string,
                end_date: endIso as string,
                status: f.status,
                description: f.description.trim() || null,
            });
        } catch (err: any) {
            const res = err?.response;
            if (!res) setErrors({ general: "Sem ligação ao servidor. Verifique a internet e tente de novo." });
            else if (res.status === 403) setErrors({ general: "A sua conta não tem permissão para gerir eventos." });
            else if (res.data && typeof res.data === "object") {
                const pick = (v: unknown) => (Array.isArray(v) ? String(v[0]) : v ? String(v) : undefined);
                const d = res.data;
                setErrors({
                    title: pick(d.title),
                    location: pick(d.location),
                    organizer: pick(d.organizer),
                    start: pick(d.start_date),
                    end: pick(d.end_date) ?? pick(d.non_field_errors),
                    status: pick(d.status),
                    description: pick(d.description),
                    general: pick(d.detail),
                });
            } else setErrors({ general: "O servidor não aceitou os dados. Tente de novo." });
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

            <Section title="O evento">
                <Box label="Título" required error={errors.title}>
                    <Input
                        value={f.title}
                        onChangeText={(t) => set("title", t, "title")}
                        placeholder="Ex.: Missa de ação de graças"
                        hasError={!!errors.title}
                    />
                </Box>
                <Box label="Local" required error={errors.location}>
                    <Input
                        icon="location-outline"
                        value={f.location}
                        onChangeText={(t) => set("location", t, "location")}
                        placeholder="Ex.: Igreja matriz"
                        hasError={!!errors.location}
                    />
                </Box>
                <Box label="Organizador" error={errors.organizer}>
                    <Input
                        icon="people-outline"
                        value={f.organizer}
                        onChangeText={(t) => set("organizer", t, "organizer")}
                        placeholder="Ex.: Grupo de jovens"
                    />
                </Box>
            </Section>

            <Section title="Quando">
                <Text style={styles.label}>
                    Início <Text style={{ color: Colors.error }}>*</Text>
                </Text>
                <View style={styles.row}>
                    <Input
                        icon="calendar-outline"
                        value={f.startDate}
                        onChangeText={(t) => set("startDate", maskDate(t), "start")}
                        placeholder="DD/MM/AAAA"
                        keyboardType="number-pad"
                        maxLength={10}
                        hasError={!!errors.start}
                        wrapStyle={{ flex: 1.4 }}
                    />
                    <Input
                        icon="time-outline"
                        value={f.startTime}
                        onChangeText={(t) => set("startTime", maskTime(t), "start")}
                        placeholder="HH:MM"
                        keyboardType="number-pad"
                        maxLength={5}
                        hasError={!!errors.start}
                        wrapStyle={{ flex: 1 }}
                    />
                </View>
                {errors.start ? <Text style={styles.error}>{errors.start}</Text> : null}

                <Text style={[styles.label, { marginTop: 14 }]}>
                    Fim <Text style={styles.hint}>· vazio = 2 horas depois</Text>
                </Text>
                <View style={styles.row}>
                    <Input
                        icon="calendar-outline"
                        value={f.endDate}
                        onChangeText={(t) => set("endDate", maskDate(t), "end")}
                        placeholder="Mesmo dia"
                        keyboardType="number-pad"
                        maxLength={10}
                        hasError={!!errors.end}
                        wrapStyle={{ flex: 1.4 }}
                    />
                    <Input
                        icon="time-outline"
                        value={f.endTime}
                        onChangeText={(t) => set("endTime", maskTime(t), "end")}
                        placeholder="HH:MM"
                        keyboardType="number-pad"
                        maxLength={5}
                        hasError={!!errors.end}
                        wrapStyle={{ flex: 1 }}
                    />
                </View>
                {errors.end ? <Text style={styles.error}>{errors.end}</Text> : null}
            </Section>

            <Section title="Estado">
                <View style={styles.chips}>
                    {STATUS_ORDER.map((s) => {
                        const meta = STATUS_META[s];
                        const sel = f.status === s;
                        return (
                            <Pressable
                                key={s}
                                onPress={() => set("status", s, "status")}
                                style={[styles.chip, sel && { backgroundColor: meta.color, borderColor: meta.color }]}
                                accessibilityRole="radio"
                                accessibilityState={{ selected: sel }}
                            >
                                <Text style={[styles.chipText, sel && { color: "#FFFFFF" }]}>{meta.label}</Text>
                            </Pressable>
                        );
                    })}
                </View>
                {errors.status ? <Text style={styles.error}>{errors.status}</Text> : null}
            </Section>

            <Section title="Descrição">
                <Input
                    value={f.description}
                    onChangeText={(t) => set("description", t)}
                    placeholder="Programa, o que levar, contactos…"
                    multiline
                    style={{ minHeight: 100 }}
                />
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

function Input({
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

const styles = StyleSheet.create({
    banner: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginTop: 16, borderRadius: 12, backgroundColor: "#FBEAEA" },
    bannerText: { flex: 1, fontSize: 14, color: Colors.error },

    section: { marginTop: 20 },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginBottom: 8, marginLeft: 4 },
    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 16, gap: 14 },
    row: { flexDirection: "row", gap: 10 },

    label: { fontSize: 13, fontWeight: "600", color: Colors.ink, marginBottom: 6 },
    hint: { fontSize: 12, fontWeight: "400", color: Colors.muted },
    error: { fontSize: 13, color: Colors.error, marginTop: 6 },

    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: Colors.line, backgroundColor: "#FFFEFB" },
    chipText: { fontSize: 14, fontWeight: "600", color: Colors.muted },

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