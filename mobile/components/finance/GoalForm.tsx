import { useEffect, useMemo, useState } from "react";
import { View, Text, Switch, StyleSheet } from "react-native";

import { AmountInput, apiErrors, Field, FormBanner, FormInput, FormSection, SubmitButton } from "../forms/FormKit";
import { displayToIso, isoToDisplay, maskDate } from "../../utils/dates";
import { parseMoney } from "../../utils/format";
import Colors from "../../theme/colors";
import type { FinancialGoal, GoalInput } from "../../services/finance";

type F = "title" | "target_amount" | "deadline";
type Errors = Partial<Record<F | "general", string>>;

type Props = {
    initial?: FinancialGoal | null;
    submitLabel: string;
    onSubmit: (data: GoalInput) => Promise<void>;
    onDirtyChange?: (dirty: boolean) => void;
};

export default function GoalForm({ initial, submitLabel, onSubmit, onDirtyChange }: Props) {
    const start = useMemo(
        () => ({
            title: initial?.title ?? "",
            target: initial ? Number(initial.target_amount).toFixed(2).replace(".", ",") : "",
            deadline: isoToDisplay(initial?.deadline),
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

    const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K], err?: F) => {
        setF((p) => ({ ...p, [k]: v }));
        if (err && errors[err]) setErrors((e) => ({ ...e, [err]: undefined }));
    };

    const submit = async () => {
        const e: Errors = {};
        if (!f.title.trim()) e.title = "Dê um nome à meta.";
        const target = parseMoney(f.target);
        if (!target) e.target_amount = "Escreva o valor a juntar, maior que zero.";
        // O prazo pode ser no futuro (é para isso que serve)
        const deadline = displayToIso(f.deadline, { allowFuture: true });
        if (deadline === "invalid") e.deadline = "Use DD/MM/AAAA, ou deixe vazio.";
        if (Object.keys(e).length) return setErrors(e);

        setSaving(true);
        setErrors({});
        try {
            await onSubmit({
                title: f.title.trim(),
                target_amount: target!,
                deadline: deadline as string | null,
                active: f.active,
            });
        } catch (err) {
            setErrors(apiErrors(err, ["title", "target_amount", "deadline"]));
        } finally {
            setSaving(false);
        }
    };

    return (
        <View>
            <FormBanner message={errors.general} />

            <FormSection title="A meta">
                <Field label="Nome" required error={errors.title}>
                    <FormInput
                        icon="flag-outline"
                        value={f.title}
                        onChangeText={(t) => set("title", t, "title")}
                        placeholder="Ex.: Novo sistema de som da igreja"
                        hasError={!!errors.title}
                    />
                </Field>
                <Field label="Valor a juntar" required error={errors.target_amount}>
                    <AmountInput value={f.target} onChangeText={(t) => set("target", t, "target_amount")} hasError={!!errors.target_amount} />
                </Field>
                <Field label="Prazo" hint="opcional" error={errors.deadline}>
                    <FormInput
                        icon="calendar-outline"
                        value={f.deadline}
                        onChangeText={(t) => set("deadline", maskDate(t), "deadline")}
                        placeholder="DD/MM/AAAA"
                        keyboardType="number-pad"
                        maxLength={10}
                        hasError={!!errors.deadline}
                    />
                </Field>
            </FormSection>

            <FormSection title="Estado">
                <View style={styles.switchRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.switchLabel}>Meta ativa</Text>
                        <Text style={styles.switchHint}>
                            {f.active ? "Aparece no painel e aceita contributos." : "Fica guardada, mas não aceita contributos."}
                        </Text>
                    </View>
                    <Switch
                        value={f.active}
                        onValueChange={(v) => set("active", v)}
                        trackColor={{ false: Colors.line, true: Colors.gold }}
                        thumbColor={f.active ? Colors.wine : "#f4f3f4"}
                    />
                </View>
            </FormSection>

            {initial ? (
                <Text style={styles.note}>O valor já juntado é a soma dos contributos e não se altera aqui.</Text>
            ) : null}

            <SubmitButton label={submitLabel} onPress={submit} loading={saving} />
        </View>
    );
}

const styles = StyleSheet.create({
    switchRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    switchLabel: { fontSize: 15, fontWeight: "600", color: Colors.ink },
    switchHint: { fontSize: 13, color: Colors.muted, marginTop: 2 },
    note: { fontSize: 13, color: Colors.muted, textAlign: "center", marginTop: 16 },
});