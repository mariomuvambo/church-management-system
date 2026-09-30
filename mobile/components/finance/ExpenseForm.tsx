import { useCallback, useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import {
    AmountInput,
    apiErrors,
    ChoiceChips,
    Field,
    FormBanner,
    FormInput,
    FormSection,
    SubmitButton,
} from "../forms/FormKit";
import { displayToIso, isoToDisplay, maskDate } from "../../utils/dates";
import { parseMoney } from "../../utils/format";
import Colors from "../../theme/colors";
import { getExpenseCategories, type Expense, type ExpenseCategory, type ExpenseInput } from "../../services/finance";

type F = "category" | "description" | "amount" | "expense_date" | "supplier" | "invoice_number";
type Errors = Partial<Record<F | "general", string>>;

const today = () => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};

type Props = {
    initial?: Expense | null;
    submitLabel: string;
    onSubmit: (data: ExpenseInput) => Promise<void>;
    onDirtyChange?: (dirty: boolean) => void;
};

export default function ExpenseForm({ initial, submitLabel, onSubmit, onDirtyChange }: Props) {
    const start = useMemo(
        () => ({
            category: initial?.category ?? null,
            description: initial?.description ?? "",
            amount: initial ? Number(initial.amount).toFixed(2).replace(".", ",") : "",
            date: initial ? isoToDisplay(initial.expense_date) : today(),
            supplier: initial?.supplier ?? "",
            invoice: initial?.invoice_number ?? "",
        }),
        [initial]
    );

    const [f, setF] = useState(start);
    const [categories, setCategories] = useState<ExpenseCategory[]>([]);
    const [loadingCats, setLoadingCats] = useState(true);
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    useFocusEffect(useCallback(() => {
        getExpenseCategories()
            .then((list) => setCategories(list.filter((c) => c.active || c.id === initial?.category)))
            .catch(() => setErrors((e) => ({ ...e, category: "Não foi possível carregar as categorias." })))
            .finally(() => setLoadingCats(false));
    }, [initial]));

    useEffect(() => {
        onDirtyChange?.(JSON.stringify(f) !== JSON.stringify(start));
    }, [f, start, onDirtyChange]);

    const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K], err?: F) => {
        setF((p) => ({ ...p, [k]: v }));
        if (err && errors[err]) setErrors((e) => ({ ...e, [err]: undefined }));
    };

    const submit = async () => {
        const e: Errors = {};
        if (!f.category) e.category = "Escolha a categoria.";
        if (!f.description.trim()) e.description = "Diga em que foi gasto.";
        const amount = parseMoney(f.amount);
        if (!amount) e.amount = "Escreva um valor maior que zero, por exemplo 3500 ou 3500,50.";
        const iso = displayToIso(f.date);
        if (!f.date || iso === "invalid" || iso === null) e.expense_date = "Use DD/MM/AAAA com uma data que não seja no futuro.";
        if (Object.keys(e).length) return setErrors(e);

        setSaving(true);
        setErrors({});
        try {
            await onSubmit({
                category: f.category!,
                description: f.description.trim(),
                amount: amount!,
                expense_date: iso as string,
                supplier: f.supplier.trim() || null,
                invoice_number: f.invoice.trim() || null,
            });
        } catch (err) {
            setErrors(apiErrors(err, ["category", "description", "amount", "expense_date", "supplier", "invoice_number"]));
        } finally {
            setSaving(false);
        }
    };

    return (
        <View>
            <FormBanner message={errors.general} />

            <FormSection title="A despesa">
                <Field label="Categoria" required error={errors.category}>
                    {loadingCats ? (
                        <ActivityIndicator color={Colors.gold} style={{ alignSelf: "flex-start" }} />
                    ) : categories.length === 0 ? (
                        <Pressable
                            onPress={() => router.push({ pathname: "/finance/categories", params: { tipo: "expense" } })}
                            style={{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.gold, backgroundColor: "rgba(201,162,74,0.10)" }}
                            accessibilityRole="button"
                        >
                            <Ionicons name="add-circle-outline" size={18} color={Colors.wine} />
                            <Text style={{ fontSize: 14, fontWeight: "700", color: Colors.wine }}>Ainda não há categorias. Criar a primeira</Text>
                        </Pressable>
                    ) : (
                        <ChoiceChips
                            options={categories.map((c) => ({ value: c.id, label: c.name }))}
                            value={f.category}
                            onChange={(v) => set("category", v, "category")}
                        />
                    )}
                </Field>
                <Field label="Descrição" required error={errors.description}>
                    <FormInput
                        value={f.description}
                        onChangeText={(t) => set("description", t, "description")}
                        placeholder="Ex.: Conta de energia de setembro"
                        hasError={!!errors.description}
                    />
                </Field>
            </FormSection>

            <FormSection title="Valor e data">
                <Field label="Valor" required error={errors.amount}>
                    <AmountInput value={f.amount} onChangeText={(t) => set("amount", t, "amount")} hasError={!!errors.amount} />
                </Field>
                <Field label="Data" required error={errors.expense_date}>
                    <FormInput
                        icon="calendar-outline"
                        value={f.date}
                        onChangeText={(t) => set("date", maskDate(t), "expense_date")}
                        placeholder="DD/MM/AAAA"
                        keyboardType="number-pad"
                        maxLength={10}
                        hasError={!!errors.expense_date}
                    />
                </Field>
            </FormSection>

            <FormSection title="Comprovativo" hint="Opcional, mas recomendado">
                <Field label="Fornecedor" error={errors.supplier}>
                    <FormInput icon="storefront-outline" value={f.supplier} onChangeText={(t) => set("supplier", t)} placeholder="Ex.: EDM" />
                </Field>
                <Field label="N.º da fatura ou recibo" error={errors.invoice_number}>
                    <FormInput icon="document-text-outline" value={f.invoice} onChangeText={(t) => set("invoice", t)} placeholder="Ex.: FT 2026/0412" />
                </Field>
            </FormSection>

            <SubmitButton label={submitLabel} onPress={submit} loading={saving} />
        </View>
    );
}