import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import ContributionForm from "../../../components/contributions/ContributionForm";
import MemberFormScreen from "../../../components/members/MemberFormScreen";
import { getContribution, updateContribution, type Contribution } from "../../../services/contributions";
import { canSeeFinance } from "../../../utils/permissions";
import Colors from "../../../theme/colors";

export default function EditContributionScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const contributionId = Number(id);

    const [item, setItem] = useState<Contribution | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const load = () => {
        setLoading(true);
        setFailed(false);
        getContribution(contributionId)
            .then(setItem)
            .catch(() => setFailed(true))
            .finally(() => setLoading(false));
    };

    useEffect(load, [contributionId]);

    return (
        <MemberFormScreen
            title="Corrigir contribuição"
            subtitle={item ? `Recibo ${item.receipt_number}` : "A carregar…"}
            loading={loading}
            canAccess={canSeeFinance}
            blockedText="Só a tesouraria, o padre ou um administrador pode corrigir contribuições."
        >
            {({ setDirty }) =>
                failed || !item ? (
                    <View style={styles.error}>
                        <Ionicons name="cloud-offline-outline" size={36} color={Colors.muted} />
                        <Text style={styles.errorText}>Não foi possível carregar esta contribuição.</Text>
                        <Pressable style={styles.retry} onPress={load}>
                            <Text style={styles.retryText}>Tentar de novo</Text>
                        </Pressable>
                    </View>
                ) : (
                    <ContributionForm
                        initial={item}
                        submitLabel="Guardar correção"
                        onDirtyChange={setDirty}
                        onSubmit={async (data) => {
                            await updateContribution(contributionId, data);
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