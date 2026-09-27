import { Pressable, Text, View, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useUnreadCount } from "../../hooks/useUnreadCount";
import Colors from "../../theme/colors";

type Props = {
    // "light" para fundos escuros (cabeçalho vinho), "dark" para fundos claros
    tone?: "light" | "dark";
};

export default function NotificationBell({ tone = "dark" }: Props) {
    const { count } = useUnreadCount();
    const iconColor = tone === "light" ? Colors.ivory : Colors.ink;

    return (
        <Pressable
            onPress={() => router.push("/notifications")}
            hitSlop={10}
            style={({ pressed }) => [
                styles.button,
                tone === "light" ? styles.onDark : styles.onLight,
                pressed && { opacity: 0.8 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={count ? `Notificações, ${count} por ler` : "Notificações"}
        >
            <Ionicons name={count ? "notifications" : "notifications-outline"} size={22} color={iconColor} />
            {count > 0 && (
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{count > 99 ? "99+" : count}</Text>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
    },
    onLight: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line },
    onDark: { backgroundColor: "rgba(250,246,238,0.12)" },
    badge: {
        position: "absolute",
        top: 4,
        right: 2,
        minWidth: 18,
        height: 18,
        paddingHorizontal: 4,
        borderRadius: 9,
        backgroundColor: Colors.gold,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: Colors.ivory,
    },
    badgeText: { fontSize: 10, fontWeight: "800", color: Colors.ink },
});
