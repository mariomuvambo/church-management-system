import { useState, type ReactNode } from "react";
import {
    View,
    Text,
    Pressable,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
    StyleSheet,
} from "react-native";
import { Stack, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canManageMembers } from "../../utils/permissions";
import Colors, { fonts } from "../../theme/colors";

type Props = {
    title: string;
    subtitle: string;
    loading?: boolean;
    // Texto mostrado a quem não tem permissão (varia por módulo)
    blockedText?: string;
    children: (helpers: { setDirty: (d: boolean) => void }) => ReactNode;
};

export default function MemberFormScreen({
    title,
    subtitle,
    loading,
    blockedText = "Só a secretaria, o padre ou um administrador pode registar e editar membros.",
    children,
}: Props) {
    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user, loading: userLoading } = useCurrentUser();
    const [dirty, setDirty] = useState(false);

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    const goBack = () => {
        if (!dirty) {
            router.back();
            return;
        }
        Alert.alert(
            "Sair sem guardar?",
            "As alterações feitas neste formulário vão perder-se.",
            [
                { text: "Continuar a editar", style: "cancel" },
                { text: "Sair", style: "destructive", onPress: () => router.back() },
            ]
        );
    };

    const blocked = !userLoading && !canManageMembers(user?.role);

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <Stack.Screen options={{ headerShown: false, gestureEnabled: !dirty }} />

            <View style={styles.header}>
                <Pressable onPress={goBack} style={styles.back} hitSlop={10} accessibilityLabel="Voltar">
                    <Ionicons name="chevron-back" size={22} color={Colors.ink} />
                </Pressable>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, titleFont]}>{title}</Text>
                    <Text style={styles.subtitle}>{subtitle}</Text>
                </View>
            </View>

            {loading || userLoading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={Colors.wine} />
                </View>
            ) : blocked ? (
                <View style={[styles.center, { padding: 32 }]}>
                    <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                    <Text style={styles.blockedTitle}>Sem permissão</Text>
                    <Text style={styles.blockedText}>{blockedText}</Text>
                </View>
            ) : (
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                >
                    <ScrollView
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
                    >
                        {children({ setDirty })}
                    </ScrollView>
                </KeyboardAvoidingView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.line,
    },
    back: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    title: { fontSize: 26, color: Colors.ink },
    subtitle: { fontSize: 13, color: Colors.muted, marginTop: 1 },
    content: {
        width: "100%",
        maxWidth: 720,
        alignSelf: "center",
        paddingHorizontal: 20,
    },
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    blockedTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink, marginTop: 14 },
    blockedText: { fontSize: 14, color: Colors.muted, marginTop: 6, textAlign: "center", maxWidth: 300 },
});
