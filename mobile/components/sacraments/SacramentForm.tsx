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
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import MemberPicker, { type PickedMember } from "../members/MemberPicker";
import { displayToIso, isoToDisplay, maskDate } from "../../utils/dates";
import Colors from "../../theme/colors";
import {
    SACRAMENT_META,
    SACRAMENT_ORDER,
    type Sacrament,
    type SacramentInput,
    type SacramentType,
} from "../../services/sacraments";

type Field = "member" | "sacrament_type" | "date" | "celebrant" | "book" | "page" | "number" | "observations";
type Errors = Partial<Record<Field | "general", string>>;

type Props = {
    initial?: Sacrament | null;
    // Quando se regista a partir da ficha de um membro, ele já vem escolhido
    presetMember?: PickedMember | null;
    submitLabel: string;
    onSubmit: (data: SacramentInput) => Promise<void>;
    onDirtyChange?: (dirty: boolean) => void;
};

export default function SacramentForm({ initial, presetMember, submitLabel, onSubmit, onDirtyChange }: Props) {
    const start = useMemo(
        () => ({
            member: initial
                ? { id: initial.member, full_name: initial.member_name, member_code: initial.member_code }
                : presetMember ?? null,
            type: (initial?.sacrament_type ?? "BAPTISM") as SacramentType,
            date: isoToDisplay(initial?.date),
            celebrant: initial?.celebrant ?? "",
            book: initial?.book ?? "",
            page: initial?.page ?? "",
            number: initial?.number ?? "",
            observations: initial?.observations ?? "",
        }),
        [initial, presetMember]
    );

    const [member, setMember] = useState<PickedMember | null>(start.member);
    const [type, setType] = useState<SacramentType>(start.type);
    const [date, setDate] = useState(start.date);
    const [celebrant, setCelebrant] = useState(start.celebrant);
    const [book, setBook] = useState(start.book);
    const [page, setPage] = useState(start.page);
    const [number, setNumber] = useState(start.number);
    const [observations, setObservations] = useState(start.observations);
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    // Avisa o ecrã pai se há alterações por guardar
    useEffect(() => {
        const now = JSON.stringify({ m: member?.id, type, date, celebrant, book, page, number, observations });
        const was = JSON.stringify({
            m: start.member?.id,
            type: start.type,
            date: start.date,
            celebrant: start.celebrant,
            book: start.book,
            page: start.page,
            number: start.number,
            observations: start.observations,
        });
        onDirtyChange?.(now !== was);
    }, [member, type, date, celebrant, book, page, number, observations, start, onDirtyChange]);

    const clear = (f: Field) => errors[f] && setErrors((e) => ({ ...e, [f]: undefined }));

    const submit = async () => {
        const e: Errors = {};
        if (!member) e.member = "Escolha o membro que recebeu o sacramento.";
        const iso = displayToIso(date);
        if (!date) e.date = "Indique a data.";
        else if (iso === "invalid") e.date = "Use DD/MM/AAAA com uma data que não seja no futuro.";
        if (!celebrant.trim()) e.celebrant = "Indique o nome do celebrante.";
        if (Object.keys(e).length) {
            setErrors(e);
            return;
        }

        setSaving(true);
        setErrors({});
        try {
            await onSubmit({
                member: member!.id,
                sacrament_type: type,
                date: iso as string,
                celebrant: celebrant.trim(),
                book: book.trim() || null,
                page: page.trim() || null,
                number: number.trim() || null,
                observations: observations.trim() || null,
            });
        } catch (err: any) {
            const res = err?.response;
            if (!res) {
                setErrors({ general: "Sem ligação ao servidor. Verifique a internet e tente de novo." });
            } else if (res.status === 403) {
                setErrors({ general: "A sua conta não tem permissão para registar sacramentos." });
            } else if (res.data && typeof res.data === "object") {
                const mapped: Errors = {};
                for (const [key, value] of Object.entries(res.data)) {
                    const msg = Array.isArray(value) ? String(value[0]) : String(value);
                    if (["member", "sacrament_type", "date", "celebrant", "book", "page", "number", "observations"].includes(key)) {
                        mapped[key as Field] = msg;
                    } else {
                        mapped.general = msg;
                    }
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

            {/* ---------- Quem e o quê ---------- */}
            <Section title="Sacramento">
                <FieldBox label="Membro" required error={errors.member}>
                    <MemberPicker
                        value={member}
                        onChange={(m) => {
                            setMember(m);
                            clear("member");
                        }}
                        hasError={!!errors.member}
                    />
                </FieldBox>

                <FieldBox label="Tipo" required error={errors.sacrament_type}>
                    <View style={styles.types}>
                        {SACRAMENT_ORDER.map((t) => {
                            const meta = SACRAMENT_META[t];
                            const sel = type === t;
                            return (
                                <Pressable
                                    key={t}
                                    onPress={() => {
                                        setType(t);
                                        clear("sacrament_type");
                                    }}
                                    style={[
                                        styles.type,
                                        sel && { borderColor: meta.color, backgroundColor: `${meta.color}14` },
                                    ]}
                                    accessibilityRole="radio"
                                    accessibilityState={{ selected: sel }}
                                >
                                    <View style={[styles.typeIcon, { backgroundColor: sel ? meta.color : "#F1ECE4" }]}>
                                        <MaterialCommunityIcons
                                            name={meta.icon as any}
                                            size={18}
                                            color={sel ? "#FFFFFF" : Colors.muted}
                                        />
                                    </View>
                                    <Text style={[styles.typeText, sel && { color: meta.color }]} numberOfLines={1}>
                                        {meta.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </FieldBox>

                <View style={styles.row}>
                    <FieldBox label="Data" required error={errors.date} style={{ flex: 1 }}>
                        <Input
                            icon="calendar-outline"
                            value={date}
                            onChangeText={(t) => {
                                setDate(maskDate(t));
                                clear("date");
                            }}
                            placeholder="DD/MM/AAAA"
                            keyboardType="number-pad"
                            maxLength={10}
                            hasError={!!errors.date}
                        />
                    </FieldBox>
                    <FieldBox label="Celebrante" required error={errors.celebrant} style={{ flex: 1.4 }}>
                        <Input
                            icon="person-outline"
                            value={celebrant}
                            onChangeText={(t) => {
                                setCelebrant(t);
                                clear("celebrant");
                            }}
                            placeholder="Ex.: Pe. João Machava"
                            autoCapitalize="words"
                            hasError={!!errors.celebrant}
                        />
                    </FieldBox>
                </View>
            </Section>

            {/* ---------- Registo oficial ---------- */}
            <Section title="Registo no livro" hint="Opcional, mas recomendado">
                <View style={styles.row}>
                    <FieldBox label="Livro" error={errors.book} style={{ flex: 1 }}>
                        <Input value={book} onChangeText={(t) => { setBook(t); clear("book"); }} placeholder="Ex.: 12" hasError={!!errors.book} />
                    </FieldBox>
                    <FieldBox label="Folha" error={errors.page} style={{ flex: 1 }}>
                        <Input value={page} onChangeText={(t) => { setPage(t); clear("page"); }} placeholder="Ex.: 45" keyboardType="number-pad" hasError={!!errors.page} />
                    </FieldBox>
                    <FieldBox label="Número" error={errors.number} style={{ flex: 1 }}>
                        <Input value={number} onChangeText={(t) => { setNumber(t); clear("number"); }} placeholder="Ex.: 318" keyboardType="number-pad" hasError={!!errors.number} />
                    </FieldBox>
                </View>

                <FieldBox label="Observações" error={errors.observations}>
                    <Input
                        value={observations}
                        onChangeText={setObservations}
                        placeholder="Padrinhos, testemunhas, notas à margem…"
                        multiline
                        style={{ minHeight: 90 }}
                    />
                </FieldBox>
            </Section>

            {errorCount > 0 && !errors.general && (
                <Text style={styles.summary}>
                    {errorCount === 1 ? "Corrija o campo assinalado." : `Corrija os ${errorCount} campos assinalados.`}
                </Text>
            )}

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

// ---------- Peças ----------

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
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

function FieldBox({
    label,
    required,
    error,
    children,
    style,
}: {
    label: string;
    required?: boolean;
    error?: string;
    children: ReactNode;
    style?: object;
}) {
    return (
        <View style={[{ minWidth: 90 }, style]}>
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
    multiline,
    ...rest
}: TextInputProps & { icon?: keyof typeof Ionicons.glyphMap; hasError?: boolean }) {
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
    sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8, marginHorizontal: 4 },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: Colors.wine },
    hint: { fontSize: 12, color: Colors.muted },
    card: {
        backgroundColor: Colors.white,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: 16,
        gap: 16,
    },
    row: { flexDirection: "row", gap: 10, flexWrap: "wrap" },

    label: { fontSize: 13, fontWeight: "600", color: Colors.ink, marginBottom: 6 },
    error: { fontSize: 13, color: Colors.error, marginTop: 6 },

    types: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    type: {
        flexGrow: 1,
        flexBasis: "46%",
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        padding: 10,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: "#FFFEFB",
    },
    typeIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
    typeText: { flex: 1, fontSize: 14, fontWeight: "700", color: Colors.muted },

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
