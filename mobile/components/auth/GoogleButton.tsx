import { useState } from "react";
import { Pressable, Text, View, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { continueWithGoogle, type GoogleResult } from "../../services/googleAuth";
import Colors from "../../theme/colors";

type Props = {
    label?: string;
    onResult: (result: GoogleResult) => void;
};

/** Botão "Continuar com Google", com o separador "ou" por cima. */
export default function GoogleButton({ label = "Continuar com Google", onResult }: Props) {
    const [busy, setBusy] = useState(false);

    const press = async () => {
        setBusy(true);
        try {
            onResult(await continueWithGoogle());
        } finally {
            setBusy(false);
        }
    };

    return (
        <View>
            <View style={styles.divider}>
                <View style={styles.line} />
                <Text style={styles.or}>ou</Text>
                <View style={styles.line} />
            </View>

            <Pressable
                onPress={press}
                disabled={busy}
                style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }, busy && { opacity: 0.7 }]}
                accessibilityRole="button"
                accessibilityLabel={label}
            >
                {busy ? (
                    <ActivityIndicator color={Colors.ink} />
                ) : (
                    <>
                        <Ionicons name="logo-google" size={20} color="#4285F4" />
                        <Text style={styles.text}>{label}</Text>
                    </>
                )}
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    divider: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 18 },
    line: { flex: 1, height: 1, backgroundColor: Colors.line },
    or: { fontSize: 13, color: Colors.muted, fontWeight: "600" },
    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        height: 54,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: Colors.white,
    },
    text: { fontSize: 16, fontWeight: "700", color: Colors.ink },
});