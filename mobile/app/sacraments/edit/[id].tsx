import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import SacramentForm from "../../../components/sacraments/SacramentForm";
import MemberFormScreen from "../../../components/members/MemberFormScreen";
import { getSacrament, updateSacrament, type Sacrament } from "../../../services/sacraments";
import Colors from "../../../theme/colors";

export default function EditSacramentScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const sacramentId = Number(id);

    const [sacrament, setSacrament] = useState<Sacrament | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const load = () => {
        setLoading(true);
        setFailed(false);
        getSacrament(sacramentId)
            .then(setSacrament)
            .catch(() => setFailed(true))
            .finally(() => setLoading(false));
    };

    useEffect(load, [sacramentId]);

    return (
        <MemberFormScreen
            title="Editar sacramento"
            subtitle={sacrament ? `${sacrament.sacrament_type_display} · ${sacrament.member_name}` : "A carregar…"}
            loading={loading}
            blockedText="Só a secretaria, o padre ou um administrador pode editar sacramentos."
        >
            {({ setDirty }) =>
                failed || !sacrament ? (
                    <View style={styles.error}>
                        <Ionicons name="cloud-offline-outline" size={36} color={Colors.muted} />
                        <Text style={styles.errorText}>Não foi possível carregar este registo.</Text>
                        <Pressable style={styles.retry} onPress={load}>
                            <Text style={styles.retryText}>Tentar de novo</Text>
                        </Pressable>
                    </View>
                ) : (
                    <SacramentForm
                        initial={sacrament}
                        submitLabel="Guardar alterações"
                        onDirtyChange={setDirty}
                        onSubmit={async (data) => {
                            await updateSacrament(sacramentId, data);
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
