import {
    View,
    Text,
    ScrollView,
    Pressable,
    Alert,
    ActivityIndicator,
    StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import MemberAvatar from "../../components/members/MemberAvatar";
import { logout } from "../../services/logout";
import { useCurrentUser, clearCurrentUserCache } from "../../hooks/useCurrentUser";
import Colors, { fonts } from "../../theme/colors";
import { ROLE_LABELS } from "../../types/members";
import { ROLE_COLORS, ROLE_DESCRIPTIONS } from "../../types/users";
import EmailNotificationsToggle from "../../components/notifications/EmailNotificationsToggle";

export default function ProfileScreen() {
    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const { user, loading } = useCurrentUser();

    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    const confirmLogout = () => {
        Alert.alert("Terminar sessão", "Vai precisar do email e da senha para entrar de novo.", [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Terminar sessão",
                style: "destructive",
                onPress: async () => {
                    await logout();
                    // Evita que a próxima pessoa herde o papel desta
                    clearCurrentUserCache();
                    router.replace("/login");
                },
            },
        ]);
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={Colors.wine} />
            </View>
        );
    }

    const fullName = user ? `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || user.email : "";
    const role = user?.role;
    const roleColor = role ? ROLE_COLORS[role] : null;

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
            showsVerticalScrollIndicator={false}
        >
            {/* ---------- Cabeçalho ---------- */}
            <LinearGradient
                colors={[Colors.wine, "#2E0F2A", Colors.night]}
                style={[styles.hero, { paddingTop: insets.top + 28 }]}
            >
                {user && (
                    <MemberAvatar
                        id={user.id}
                        firstName={user.first_name || user.email}
                        lastName={user.last_name}
                        size={88}
                        ring
                    />
                )}
                <Text style={[styles.name, titleFont]}>{fullName || "A minha conta"}</Text>
                {user && <Text style={styles.email}>{user.email}</Text>}

                {role && roleColor && (
                    <View style={[styles.roleBadge, { backgroundColor: roleColor.bg }]}>
                        <Ionicons name="key-outline" size={13} color={roleColor.fg} />
                        <Text style={[styles.roleText, { color: roleColor.fg }]}>{ROLE_LABELS[role]}</Text>
                    </View>
                )}
            </LinearGradient>

            <View style={styles.body}>
                {!user ? (
                    <View style={styles.card}>
                        <Text style={styles.muted}>
                            Não foi possível carregar os dados da conta. Termine a sessão e entre de novo.
                        </Text>
                    </View>
                ) : (
                    <>
                        {/* ---------- O que este papel permite ---------- */}
                        <Text style={styles.sectionTitle}>O seu acesso</Text>
                        <View style={styles.card}>
                            <Text style={styles.cardText}>{role ? ROLE_DESCRIPTIONS[role] : "—"}</Text>
                        </View>

                        {/* ---------- Ficha de membro ---------- */}
                         <Text style={styles.sectionTitle}>Ficha paroquial</Text>
                        {user.member ? (
                            <MenuItem
                                icon="person-circle-outline"
                                title={user.member.full_name}
                                subtitle={`Código ${user.member.member_code}`}
                                onPress={() => router.push(`/members/${user.member!.id}`)}
                            />
                        ) : (
                            <View style={styles.card}>
                                <Text style={styles.cardText}>
                                    Esta conta ainda não está ligada a uma ficha de membro.
                                </Text>
                                <Text style={styles.muted}>A secretaria paroquial pode fazer esta ligação.</Text>
                            </View>
                        )}

                        {user.member && (
                            <MenuItem
                                icon="document-text-outline"
                                title="As minhas certidões"
                                subtitle="Abrir e partilhar os documentos emitidos"
                                onPress={() => router.push("/certificates")}
                            />
                        )}

                        {/* ---------- Notificações (TODOS) ---------- */}
                        <Text style={styles.sectionTitle}>Notificações</Text>
                        <EmailNotificationsToggle
                            initial={user.email_notifications ?? true}
                            email={user.email}
                        />

                         {/* ---------- Administração (SÓ ADMIN) ---------- */}
                        {role === "ADMIN" && (
                            <>
                                <Text style={styles.sectionTitle}>Administração</Text>
                                <MenuItem
                                    icon="shield-checkmark-outline"
                                    title="Utilizadores e papéis"
                                    subtitle="Ver quem tem acesso e mudar papéis"
                                    onPress={() => router.push("/users")}
                                />
                            </>
                        )}
                    </>
                )}

                {/* ---------- Sessão ---------- */}
                <Pressable
                    onPress={confirmLogout}
                    style={({ pressed }) => [styles.logout, pressed && { opacity: 0.85 }]}
                    accessibilityRole="button"
                >
                    <Ionicons name="log-out-outline" size={20} color={Colors.error} />
                    <Text style={styles.logoutText}>Terminar sessão</Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

function MenuItem({
    icon,
    title,
    subtitle,
    onPress,
}: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress: () => void;
}) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
            accessibilityRole="button"
        >
            <View style={styles.itemIcon}>
                <Ionicons name={icon} size={22} color={Colors.wine} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{title}</Text>
                {subtitle ? <Text style={styles.itemSub}>{subtitle}</Text> : null}
            </View>
            <Ionicons name="chevron-forward" size={20} color="#B5A898" />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: Colors.ivory },

    hero: {
        alignItems: "center",
        paddingHorizontal: 24,
        paddingBottom: 32,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    name: { fontSize: 30, color: Colors.ivory, marginTop: 14, textAlign: "center" },
    email: { fontSize: 14, color: "rgba(250,246,238,0.75)", marginTop: 2 },
    roleBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 14,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "rgba(201,162,74,0.5)",
    },
    roleText: { fontSize: 13, fontWeight: "700" },

    body: { width: "100%", maxWidth: 620, alignSelf: "center", paddingHorizontal: 20 },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginTop: 24, marginBottom: 8, marginLeft: 4 },

    card: {
        backgroundColor: Colors.white,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: 16,
        gap: 4,
    },
    cardText: { fontSize: 15, color: Colors.ink, lineHeight: 22 },
    muted: { fontSize: 14, color: Colors.muted, lineHeight: 20 },

    item: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 14,
        borderRadius: 18,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    itemPressed: { borderColor: Colors.gold, backgroundColor: "#FFFDF8" },
    itemIcon: {
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(201,162,74,0.16)",
    },
    itemTitle: { fontSize: 16, fontWeight: "600", color: Colors.ink },
    itemSub: { fontSize: 13, color: Colors.muted, marginTop: 1 },

    logout: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 52,
        marginTop: 32,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: "#E8C4C1",
        backgroundColor: "#FDF5F4",
    },
    logoutText: { color: Colors.error, fontSize: 16, fontWeight: "700" },
});
