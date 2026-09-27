import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import GroupForm from "../../../components/groups/GroupForm";
import MemberFormScreen from "../../../components/members/MemberFormScreen";
import { getGroup, updateGroup, type Group } from "../../../services/groups";
import Colors from "../../../theme/colors";

// Este é mesmo o ecrã de EDITAR: usa updateGroup, não createGroup
export default function EditGroupScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const groupId = Number(id);

    const [group, setGroup] = useState<Group | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const load = () => {
        setLoading(true);
        setFailed(false);
        getGroup(groupId)
            .then(setGroup)
            .catch(() => setFailed(true))
            .finally(() => setLoading(false));
    };

    useEffect(load, [groupId]);

    return (
        <MemberFormScreen
            title="Editar grupo"
            subtitle={group?.name ?? "A carregar…"}
            loading={loading}
            blockedText="Só a secretaria, o padre ou um administrador pode editar grupos."
        >
            {({ setDirty }) =>
                failed || !group ? (
                    <View style={styles.error}>
                        <Ionicons name="cloud-offline-outline" size={36} color={Colors.muted} />
                        <Text style={styles.errorText}>Não foi possível carregar este grupo.</Text>
                        <Pressable style={styles.retry} onPress={load}>
                            <Text style={styles.retryText}>Tentar de novo</Text>
                        </Pressable>
                    </View>
                ) : (
                    <GroupForm
                        initial={group}
                        submitLabel="Guardar alterações"
                        onDirtyChange={setDirty}
                        onSubmit={async (data) => {
                            await updateGroup(groupId, data);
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