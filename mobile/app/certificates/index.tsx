import { useCallback, useState } from "react";
import { View, Text, FlatList, Pressable, RefreshControl, ActivityIndicator, StyleSheet, ScrollView } from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHero from "../../components/layout/ScreenHero";
import CertificateCard from "../../components/cards/CertificateCard";
import {
    CERTIFICATE_META,
    CERTIFICATE_ORDER,
    getCertificates,
    type Certificate,
    type CertificateType,
} from "../../services/certificates";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers, isParishStaff } from "../../utils/permissions";
import Colors from "../../theme/colors";

// ?member=3&name=Ana%20Machava mostra só as certidões dessa pessoa
export default function CertificatesScreen() {
    const params = useLocalSearchParams<{ member?: string; name?: string; code?: string }>();
    const memberId = params.member ? Number(params.member) : undefined;

    const insets = useSafeAreaInsets();
    const { user } = useCurrentUser();
    const staff = isParishStaff(user?.role);
    const canIssue = canManageMembers(user?.role);

    const [type, setType] = useState<CertificateType | null>(null);
    const [items, setItems] = useState<Certificate[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setItems(await getCertificates({ member: memberId, type: type ?? undefined }));
            setError(null);
        } catch {
            setError("Não foi possível carregar as certidões. Puxe para baixo para tentar de novo.");
        } finally {
            setLoading(false);
        }
    }, [memberId, type]);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const title = memberId ? "Certidões" : staff ? "Certidões" : "As minhas certidões";
    const subtitle = memberId && params.name ? params.name : staff ? "Emitidas pela secretaria" : "Documentos emitidos pela paróquia";

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero title={title} subtitle={subtitle} back showBell={false} />

            <FlatList
                data={loading ? [] : items}
                keyExtractor={(c) => String(c.id)}
                renderItem={({ item }) => <CertificateCard certificate={item} hideMember={!staff || !!memberId} />}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={Colors.gold} colors={[Colors.wine]} />}
                contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 110 }]}
                ListHeaderComponent={
                    <View>
                        {staff && !memberId && (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                                <Chip label="Todas" selected={!type} onPress={() => { setLoading(true); setType(null); }} />
                                {CERTIFICATE_ORDER.map((t) => (
                                    <Chip key={t} label={CERTIFICATE_META[t].label} selected={type === t} onPress={() => { setLoading(true); setType(t); }} />
                                ))}
                            </ScrollView>
                        )}
                        {error ? (
                            <View style={styles.errorBox}>
                                <Ionicons name="cloud-offline-outline" size={18} color={Colors.error} />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        ) : null}
                    </View>
                }
                ListEmptyComponent={
                    loading ? (
                        <ActivityIndicator style={{ marginTop: 40 }} size="large" color={Colors.wine} />
                    ) : (
                        <View style={styles.empty}>
                            <Ionicons name="document-text-outline" size={36} color={Colors.goldDark} />
                            <Text style={styles.emptyTitle}>Sem certidões</Text>
                            <Text style={styles.muted}>
                                {canIssue
                                    ? "Emita uma certidão de batismo, comunhão, crisma, matrimónio ou uma declaração de membro."
                                    : "Quando a secretaria emitir uma certidão sua, ela aparece aqui para abrir e partilhar."}
                            </Text>
                        </View>
                    )
                }
            />

            {canIssue && (
                <Pressable
                    onPress={() =>
                        router.push(
                            memberId
                                ? { pathname: "/certificates/create", params: { member: memberId, name: params.name, code: params.code } }
                                : "/certificates/create"
                        )
                    }
                    style={({ pressed }) => [styles.fab, { bottom: insets.bottom + 20 }, pressed && { transform: [{ scale: 0.96 }] }]}
                    accessibilityRole="button"
                    accessibilityLabel="Emitir certidão"
                >
                    <Ionicons name="add" size={22} color={Colors.ivory} />
                    <Text style={styles.fabText}>Emitir</Text>
                </Pressable>
            )}
        </View>
    );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipOn]} accessibilityRole="button" accessibilityState={{ selected }}>
            <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    content: { width: "100%", maxWidth: 820, alignSelf: "center", paddingHorizontal: 20, paddingTop: 16, flexGrow: 1 },
    chips: { gap: 8, paddingBottom: 14 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.white },
    chipOn: { backgroundColor: Colors.wine, borderColor: Colors.wine },
    chipText: { fontSize: 14, fontWeight: "600", color: Colors.muted },
    chipTextOn: { color: Colors.ivory },
    errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginBottom: 12, borderRadius: 12, backgroundColor: "#FBEAEA" },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },
    empty: { alignItems: "center", paddingTop: 48, paddingHorizontal: 24, gap: 8 },
    emptyTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink },
    muted: { fontSize: 14, color: Colors.muted, textAlign: "center", lineHeight: 20, maxWidth: 320 },
    fab: { position: "absolute", right: 20, flexDirection: "row", alignItems: "center", gap: 8, height: 54, paddingHorizontal: 20, borderRadius: 27, backgroundColor: Colors.wine, borderWidth: 2, borderColor: Colors.gold, elevation: 6 },
    fabText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
});