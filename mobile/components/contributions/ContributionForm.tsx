import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { router, useFocusEffect } from "expo-router";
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

import MemberPicker, { type PickedMember } from "../members/MemberPicker";
import { displayToIso, isoToDisplay, maskDate } from "../../utils/dates";
import { parseMoney } from "../../utils/format";
import Colors from "../../theme/colors";
import {
    getContributionCategories,
    PAYMENT_META,
    PAYMENT_ORDER,
    type Contribution,
    type ContributionCategory,
    type ContributionInput,
    type PaymentMethod,
} from "../../services/contributions";

type Field = "member" | "category" | "amount" | "contribution_date" | "payment_method" | "notes";
type Errors = Partial<Record<Field | "general", string>>;

type Props = {
    initial?: Contribution | null;
    presetMember?: PickedMember | null;
    submitLabel: string;
    onSubmit: (data: ContributionInput) => Promise<void>;
    onDirtyChange?: (dirty: boolean) => void;
};

const todayDisplay = () => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};

// "1500.00" -> "1500,00" para o utilizador ver com vírgula
const toInputAmount = (v?: string) => (v ? Number(v).toFixed(2).replace(".", ",") : "");

export default function ContributionForm({ initial, presetMember, submitLabel, onSubmit, onDirtyChange }: Props) {
    const start = useMemo(
        () => ({
            member: initial
                ? { id: initial.member, full_name: initial.member_name, member_code: initial.member_code }
                : presetMember ?? null,
            category: initial?.category ?? null,
            amount: toInputAmount(initial?.amount),
            date: initial ? isoToDisplay(initial.contribution_date) : todayDisplay(),
            method: (initial?.payment_method ?? "CASH") as PaymentMethod,
            notes: initial?.notes ?? "",
        }),
        [initial, presetMember]
    );

    const [member, setMember] = useState<PickedMember | null>(start.member);
    const [category, setCategory] = useState<number | null>(start.category);
    const [amount, setAmount] = useState(start.amount);
    const [date, setDate] = useState(start.date);
    const [method, setMethod] = useState<PaymentMethod>(start.method);
    const [notes, setNotes] = useState(start.notes);

    const [categories, setCategories] = useState<ContributionCategory[]>([]);
    const [loadingCats, setLoadingCats] = useState(true);
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    useFocusEffect(useCallback(() => {
        // Na edição, mostra também a categoria atual mesmo que tenha sido desativada
        getContributionCategories(!initial)
            .then((list) => {
                setCategories(list.filter((c) => c.active || c.id === initial?.category));
                if (!initial && list.length === 1) setCategory(list[0].id);
            })
            .catch(() => setErrors((e) => ({ ...e, category: "Não foi possível carregar as categorias." })))
            .finally(() => setLoadingCats(false));
    }, [initial]));

    useEffect(() => {
        const now = JSON.stringify([member?.id, category, amount, date, method, notes]);
        const was = JSON.stringify([start.member?.id, start.category, start.amount, start.date, start.method, start.notes]);
        onDirtyChange?.(now !== was);
    }, [member, category, amount, date, method, notes, start, onDirtyChange]);

    const clear = (f: Field) => errors[f] && setErrors((e) => ({ ...e, [f]: undefined }));

    const submit = async () => {
        const e: Errors = {};
        if (!member) e.member = "Escolha o membro que contribuiu.";
        if (!category) e.category = "Escolha a categoria.";
        const value = parseMoney(amount);
        if (!value) e.amount = "Escreva um valor maior que zero, por exemplo 1500 ou 1500,50.";
        const iso = displayToIso(date);
        if (!date || iso === "invalid" || iso === null) e.contribution_date = "Use DD/MM/AAAA com uma data que não seja no futuro.";
        if (Object.keys(e).length) {
            setErrors(e);
            return;
        }

        setSaving(true);
        setErrors({});
        try {
            await onSubmit({
                member: member!.id,
                category: category!,
                amount: value!,
                contribution_date: iso as string,
                payment_method: method,
                notes: notes.trim() || null,
            });
        } catch (err: any) {
            const res = err?.response;
            const pick = (v: unknown) => (Array.isArray(v) ? String(v[0]) : v ? String(v) : undefined);
            if (!res) setErrors({ general: "Sem ligação ao servidor. Verifique a internet e tente de novo." });
            else if (res.status === 403) setErrors({ general: "A sua conta não pode registar contribuições." });
            else
                setErrors({
                    member: pick(res.data?.member),
                    category: pick(res.data?.category),
                    amount: pick(res.data?.amount),
                    contribution_date: pick(res.data?.contribution_date),
                    payment_method: pick(res.data?.payment_method),
                    general: pick(res.data?.detail) ?? pick(res.data?.non_field_errors),
                });
        } finally {
            setSaving(false);
        }
    };

    const preview = parseMoney(amount);

    return (
        <View>
            {errors.general ? (
                <View style={styles.banner}>
                    <Ionicons name="alert-circle-outline" size={18} color={Colors.error} />
                    <Text style={styles.bannerText}>{errors.general}</Text>
                </View>
            ) : null}

            <Section title="Quem contribuiu">
                <Box label="Membro" required error={errors.member}>
                    <MemberPicker
                        value={member}
                        onChange={(m) => {
                            setMember(m);
                            clear("member");
                        }}
                        hasError={!!errors.member}
                    />
                </Box>

                <Box label="Categoria" required error={errors.category}>
                    {loadingCats ? (
                        <ActivityIndicator color={Colors.gold} style={{ alignSelf: "flex-start" }} />
                    ) : categories.length === 0 ? (
                        <Pressable onPress={() => router.push("/finance/categories")} style={styles.createCat} accessibilityRole="button">
                            <Ionicons name="add-circle-outline" size={18} color={Colors.wine} />
                            <Text style={styles.createCatText}>Ainda não há categorias. Criar a primeira</Text>
                        </Pressable>
                    ) : (
                        <View style={styles.chips}>
                            {categories.map((c) => {
                                const sel = category === c.id;
                                return (
                                    <Pressable
                                        key={c.id}
                                        onPress={() => {
                                            setCategory(c.id);
                                            clear("category");
                                        }}
                                        style={[styles.chip, sel && styles.chipOn]}
                                        accessibilityRole="radio"
                                        accessibilityState={{ selected: sel }}
                                    >
                                        <Text style={[styles.chipText, sel && styles.chipTextOn]}>{c.name}</Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    )}
                </Box>
            </Section>

            <Section title="Valor e data">
                <Box label="Valor" required error={errors.amount}>
                    <View style={[styles.amountWrap, errors.amount && styles.inputError]}>
                        <TextInput
                            value={amount}
                            onChangeText={(t) => {
                                setAmount(t.replace(/[^\d.,\s]/g, ""));
                                clear("amount");
                            }}
                            placeholder="0,00"
                            placeholderTextColor="#D3C7B5"
                            keyboardType="decimal-pad"
                            style={styles.amountInput}
                            accessibilityLabel="Valor em meticais"
                        />
                        <Text style={styles.currency}>MT</Text>
                    </View>
                    {preview && !errors.amount ? (
                        <Text style={styles.preview}>
                            {Number(preview).toLocaleString("pt-PT", { minimumFractionDigits: 2 })} meticais
                        </Text>
                    ) : null}
                </Box>

                <Box label="Data" required error={errors.contribution_date}>
                    <Input
                        icon="calendar-outline"
                        value={date}
                        onChangeText={(t) => {
                            setDate(maskDate(t));
                            clear("contribution_date");
                        }}
                        placeholder="DD/MM/AAAA"
                        keyboardType="number-pad"
                        maxLength={10}
                        hasError={!!errors.contribution_date}
                    />
                </Box>

                <Box label="Forma de pagamento" error={errors.payment_method}>
                    <View style={styles.methods}>
                        {PAYMENT_ORDER.map((m) => {
                            const sel = method === m;
                            return (
                                <Pressable
                                    key={m}
                                    onPress={() => setMethod(m)}
                                    style={[styles.method, sel && styles.methodOn]}
                                    accessibilityRole="radio"
                                    accessibilityState={{ selected: sel }}
                                >
                                    <Ionicons name={PAYMENT_META[m].icon as any} size={18} color={sel ? Colors.ivory : Colors.muted} />
                                    <Text style={[styles.methodText, sel && { color: Colors.ivory }]}>{PAYMENT_META[m].label}</Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </Box>
            </Section>

            <Section title="Observações">
                <Input
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="Ex.: referência da transação M-Pesa"
                    multiline
                    style={{ minHeight: 80 }}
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
    card: { backgroundColor: Colors.white, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, padding: 16, gap: 16 },
    label: { fontSize: 13, fontWeight: "600", color: Colors.ink, marginBottom: 6 },
    hint: { fontSize: 13, color: Colors.muted, lineHeight: 19 },
    createCat: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.gold, backgroundColor: "rgba(201,162,74,0.10)" },
    createCatText: { fontSize: 14, fontWeight: "700", color: Colors.wine },
    error: { fontSize: 13, color: Colors.error, marginTop: 6 },

    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: Colors.line, backgroundColor: "#FFFEFB" },
    chipOn: { backgroundColor: Colors.wine, borderColor: Colors.wine },
    chipText: { fontSize: 15, fontWeight: "600", color: Colors.muted },
    chipTextOn: { color: Colors.ivory },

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

    methods: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    method: {
        flexGrow: 1,
        flexBasis: "46%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        height: 46,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: "#FFFEFB",
    },
    methodOn: { backgroundColor: Colors.wine, borderColor: Colors.wine },
    methodText: { fontSize: 14, fontWeight: "700", color: Colors.muted },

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