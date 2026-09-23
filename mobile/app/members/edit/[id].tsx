import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import MemberForm from "../../../components/forms/MemberForm";
import MemberFormScreen from "../../../components/members/MemberFormScreen";
import { getMember, updateMember } from "../../../services/members";
import Colors from "../../../theme/colors";
import type { Member } from "../../../types/members";

export default function EditMemberScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const memberId = Number(id);

    const [member, setMember] = useState<Member | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const load = () => {
        setLoading(true);
        setFailed(false);
        getMember(memberId)
            .then(setMember)
            .catch(() => setFailed(true))
            .finally(() => setLoading(false));
    };

    useEffect(load, [memberId]);

    return (
        <MemberFormScreen
            title="Editar membro"
            subtitle={member ? `${member.full_name} · ${member.member_code}` : "A carregar…"}
            loading={loading}
        >
            {({ setDirty }) =>
                failed || !member ? (
                    <View style={styles.error}>
                        <Ionicons name="cloud-offline-outline" size={36} color={Colors.muted} />
                        <Text style={styles.errorText}>Não foi possível carregar os dados deste membro.</Text>
                        <Pressable style={styles.retry} onPress={load}>
                            <Text style={styles.retryText}>Tentar de novo</Text>
                        </Pressable>
                    </View>
                ) : (
                    <MemberForm
                        initial={member}
                        submitLabel="Guardar alterações"
                        showActiveToggle
                        onDirtyChange={setDirty}
                        onSubmit={async (data) => {
                            await updateMember(memberId, data);
                            setDirty(false);
                            // O ecrã de detalhe recarrega sozinho ao voltar (useFocusEffect)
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
    errorText: { fontSize: 15, color: Colors.muted, textAlign: "center", maxWidth: 280 },
    retry: {
        height: 46,
        paddingHorizontal: 20,
        borderRadius: 14,
        backgroundColor: Colors.wine,
        alignItems: "center",
        justifyContent: "center",
    },
    retryText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
});
