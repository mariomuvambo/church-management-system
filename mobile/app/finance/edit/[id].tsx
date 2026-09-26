import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import ExpenseForm from "../../../components/finance/ExpenseForm";
import MemberFormScreen from "../../../components/members/MemberFormScreen";
import { getExpense, updateExpense, type Expense } from "../../../services/finance";
import { canSeeFinance } from "../../../utils/permissions";
import Colors from "../../../theme/colors";

export default function EditExpenseScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const expenseId = Number(id);

    const [item, setItem] = useState<Expense | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const load = () => {
        setLoading(true);
        setFailed(false);
        getExpense(expenseId)
            .then(setItem)
            .catch(() => setFailed(true))
            .finally(() => setLoading(false));
    };

    useEffect(load, [expenseId]);

    return (
        <MemberFormScreen
            title="Corrigir despesa"
            subtitle={item?.description ?? "A carregar…"}
            loading={loading}
            canAccess={canSeeFinance}
            blockedText="Só a tesouraria, o padre ou um administrador pode corrigir despesas."
        >
            {({ setDirty }) =>
                failed || !item ? (
                    <View style={styles.error}>
                        <Ionicons name="cloud-offline-outline" size={36} color={Colors.muted} />
                        <Text style={styles.errorText}>Não foi possível carregar esta despesa.</Text>
                        <Pressable style={styles.retry} onPress={load}>
                            <Text style={styles.retryText}>Tentar de novo</Text>
                        </Pressable>
                    </View>
                ) : (
                    <ExpenseForm
                        initial={item}
                        submitLabel="Guardar correção"
                        onDirtyChange={setDirty}
                        onSubmit={async (data) => {
                            await updateExpense(expenseId, data);
                            setDirty(false);
                            router.back();
                        }}
                    />
                )
            }
        </MemberFormScreen>
    );
}

const styles = StyleSheet.create({
    error: { alignItems: "center", paddingTop: 60, gap: 12 },
    errorText: { fontSize: 15, color: Colors.muted, textAlign: "center" },
    retry: { height: 46, paddingHorizontal: 20, borderRadius: 14, backgroundColor: Colors.wine, alignItems: "center", justifyContent: "center" },
    retryText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
});