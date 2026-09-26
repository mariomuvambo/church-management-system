import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import GoalForm from "../../../../components/finance/GoalForm";
import MemberFormScreen from "../../../../components/members/MemberFormScreen";
import { getGoal, updateGoal, type FinancialGoal } from "../../../../services/finance";
import { canSeeFinance } from "../../../../utils/permissions";
import Colors from "../../../../theme/colors";

export default function EditGoalScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const goalId = Number(id);

    const [goal, setGoal] = useState<FinancialGoal | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const load = () => {
        setLoading(true);
        setFailed(false);
        getGoal(goalId)
            .then(setGoal)
            .catch(() => setFailed(true))
            .finally(() => setLoading(false));
    };

    useEffect(load, [goalId]);

    return (
        <MemberFormScreen
            title="Editar meta"
            subtitle={goal?.title ?? "A carregar…"}
            loading={loading}
            canAccess={canSeeFinance}
            blockedText="Só a tesouraria, o padre ou um administrador pode editar metas."
        >
            {({ setDirty }) =>
                failed || !goal ? (
                    <View style={styles.error}>
                        <Ionicons name="cloud-offline-outline" size={36} color={Colors.muted} />
                        <Text style={styles.errorText}>Não foi possível carregar esta meta.</Text>
                        <Pressable style={styles.retry} onPress={load}>
                            <Text style={styles.retryText}>Tentar de novo</Text>
                        </Pressable>
                    </View>
                ) : (
                    <GoalForm
                        initial={goal}
                        submitLabel="Guardar alterações"
                        onDirtyChange={setDirty}
                        onSubmit={async (data) => {
                            await updateGoal(goalId, data);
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