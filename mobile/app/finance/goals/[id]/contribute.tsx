import { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import MemberFormScreen from "../../../../components/members/MemberFormScreen";
import { AmountInput, apiErrors, Field, FormBanner, FormInput, FormSection, SubmitButton } from "../../../../components/forms/FormKit";
import { addGoalContribution, getGoal, type FinancialGoal } from "../../../../services/finance";
import { canSeeFinance } from "../../../../utils/permissions";
import { formatMoney, parseMoney } from "../../../../utils/format";
import Colors from "../../../../theme/colors";

type Errors = Partial<Record<"amount" | "contributor_name" | "goal" | "general", string>>;

export default function ContributeToGoalScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const goalId = Number(id);

    const [goal, setGoal] = useState<FinancialGoal | null>(null);
    const [name, setName] = useState("");
    const [amount, setAmount] = useState("");
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        getGoal(goalId).then(setGoal).catch(() => {});
    }, [goalId]);

    const missing = goal ? Math.max(0, Number(goal.target_amount) - Number(goal.current_amount)) : 0;

    const submit = async (setDirty: (d: boolean) => void) => {
        const value = parseMoney(amount);
        if (!value) return setErrors({ amount: "Escreva um valor maior que zero." });
        setSaving(true);
        setErrors({});
        try {
            await addGoalContribution({ goal: goalId, amount: value, contributor_name: name.trim() || "Anónimo" });
            setDirty(false);
            router.back();
        } catch (err) {
            setErrors(apiErrors(err, ["amount", "contributor_name", "goal"]));
        } finally {
            setSaving(false);
        }
    };

    return (
        <MemberFormScreen
            title="Registar contributo"
            subtitle={goal?.title ?? "A carregar…"}
            canAccess={canSeeFinance}
            blockedText="Só a tesouraria, o padre ou um administrador pode registar contributos."
        >
            {({ setDirty }) => (
                <View>
                    <FormBanner message={errors.general ?? errors.goal} />

                    {goal ? (
                        <View style={styles.info}>
                            <Text style={styles.infoText}>
                                Já juntados <Text style={styles.strong}>{formatMoney(goal.current_amount)}</Text> de{" "}
                                {formatMoney(goal.target_amount)}. Faltam <Text style={styles.strong}>{formatMoney(missing)}</Text>.
                            </Text>
                        </View>
                    ) : null}

                    <FormSection title="O contributo">
                        <Field label="Valor" required error={errors.amount}>
                            <AmountInput
                                value={amount}
                                onChangeText={(t) => {
                                    setAmount(t);
                                    setDirty(true);
                                    if (errors.amount) setErrors((e) => ({ ...e, amount: undefined }));
                                }}
                                hasError={!!errors.amount}
                            />
                        </Field>
                        <Field label="De quem" hint="vazio = Anónimo" error={errors.contributor_name}>
                            <FormInput
                                icon="person-outline"
                                value={name}
                                onChangeText={(t) => {
                                    setName(t);
                                    setDirty(true);
                                }}
                                placeholder="Ex.: Família Machava, Grupo de jovens"
                            />
                        </Field>
                    </FormSection>

                    <Text style={styles.note}>
                        Um contributo registado não se pode editar nem apagar. Para corrigir um engano, registe um acerto.
                    </Text>

                    <SubmitButton label="Registar contributo" onPress={() => submit(setDirty)} loading={saving} />
                </View>
            )}
        </MemberFormScreen>
    );
}

const styles = StyleSheet.create({
    info: { marginTop: 20, padding: 14, borderRadius: 14, backgroundColor: "rgba(201,162,74,0.12)", borderWidth: 1, borderColor: "rgba(201,162,74,0.4)" },
    infoText: { fontSize: 14, color: Colors.ink, lineHeight: 20 },
    strong: { fontWeight: "800" },
    note: { fontSize: 13, color: Colors.muted, textAlign: "center", marginTop: 16, lineHeight: 19 },
});