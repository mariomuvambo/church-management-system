import type { ReactNode } from "react";
import { View, Text, Pressable, StatusBar, StyleSheet } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    useFonts,
    CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";

import NotificationBell from "../notifications/NotificationBell";
import Colors, { fonts } from "../../theme/colors";

type Props = {
    title: string;
    kicker?: string;
    subtitle?: string;
    // Mostra a seta de voltar. true = router.back(); função = ação própria
    back?: boolean | (() => void);
    // Conteúdo à direita do título. Por defeito, o sino das notificações
    right?: ReactNode;
    showBell?: boolean;
    // Por baixo do título: números, filtros…
    children?: ReactNode;
    // "floating": deixa espaço em baixo para um cartão sobreposto (pesquisa, filtros)
    variant?: "floating" | "compact";
};

/**
 * Cabeçalho vinho usado no topo dos ecrãs.
 * Ocupa o espaço da barra de estado e põe-na em branco,
 * para a hora e a bateria ficarem sempre visíveis.
 */
export default function ScreenHero({
    title,
    kicker,
    subtitle,
    back,
    right,
    showBell = true,
    children,
    variant = "compact",
}: Props) {
    const insets = useSafeAreaInsets();
    const [fontsLoaded] = useFonts({ CormorantGaramond_700Bold });
    const titleFont = fontsLoaded ? { fontFamily: fonts.display } : { fontWeight: "700" as const };

    const onBack = typeof back === "function" ? back : () => router.back();

    return (
        <LinearGradient
            colors={[Colors.wine, "#2E0F2A", Colors.night]}
            style={[
                styles.hero,
                { paddingTop: insets.top + (back ? 8 : 16) },
                variant === "floating" ? styles.floating : styles.compact,
            ]}
        >
            <StatusBar barStyle="light-content" />
            <View style={styles.inner}>
                <View style={styles.row}>
                    {back ? (
                        <Pressable onPress={onBack} style={styles.back} hitSlop={8} accessibilityLabel="Voltar">
                            <Ionicons name="chevron-back" size={22} color={Colors.ivory} />
                        </Pressable>
                    ) : null}

                    <View style={{ flex: 1, minWidth: 0 }}>
                        {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
                        <Text style={[styles.title, titleFont, back ? styles.titleSmall : null]} numberOfLines={2}>
                            {title}
                        </Text>
                        {subtitle ? (
                            <Text style={styles.subtitle} numberOfLines={2}>
                                {subtitle}
                            </Text>
                        ) : null}
                    </View>

                    {right !== undefined ? right : showBell ? <NotificationBell tone="light" /> : null}
                </View>

                {children}
            </View>
        </LinearGradient>
    );
}

/** Faixa de números dentro do cabeçalho: [{ value, label }, …] */
export function HeroStats({ items }: { items: { value: number | string; label: string }[] }) {
    return (
        <View style={styles.stats}>
            {items.map((it, i) => (
                <View key={it.label} style={[styles.stat, i > 0 && styles.statDivider]}>
                    <Text style={styles.statValue}>{it.value}</Text>
                    <Text style={styles.statLabel}>{it.label}</Text>
                </View>
            ))}
        </View>
    );
}

/** Botão de texto claro para a direita do cabeçalho (ex.: "Ler todas") */
export function HeroAction({
    icon,
    label,
    onPress,
}: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress: () => void;
}) {
    return (
        <Pressable onPress={onPress} hitSlop={8} style={styles.action} accessibilityRole="button">
            <Ionicons name={icon} size={18} color={Colors.gold} />
            <Text style={styles.actionText}>{label}</Text>
        </Pressable>
    );
}

// Margem negativa para o cartão que flutua sobre o cabeçalho "floating"
export const FLOAT_OVERLAP = -36;

const styles = StyleSheet.create({
    hero: { paddingHorizontal: 20, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
    compact: { paddingBottom: 22 },
    floating: { paddingBottom: 56 },
    inner: { width: "100%", maxWidth: 960, alignSelf: "center" },
    row: { flexDirection: "row", alignItems: "center", gap: 12 },
    back: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(250,246,238,0.12)",
    },
    kicker: { color: "rgba(250,246,238,0.7)", fontSize: 14 },
    title: { color: Colors.ivory, fontSize: 34, marginTop: 2 },
    titleSmall: { fontSize: 26 },
    subtitle: { color: "rgba(250,246,238,0.75)", fontSize: 14, marginTop: 2 },

    stats: {
        flexDirection: "row",
        marginTop: 18,
        paddingVertical: 12,
        borderRadius: 16,
        backgroundColor: "rgba(250,246,238,0.08)",
        borderWidth: 1,
        borderColor: "rgba(201,162,74,0.35)",
    },
    stat: { flex: 1, alignItems: "center" },
    statDivider: { borderLeftWidth: 1, borderLeftColor: "rgba(201,162,74,0.35)" },
    statValue: { color: Colors.ivory, fontSize: 22, fontWeight: "800" },
    statLabel: { color: "rgba(250,246,238,0.7)", fontSize: 12, marginTop: 2 },

    action: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 6 },
    actionText: { color: Colors.gold, fontWeight: "700", fontSize: 14 },
});