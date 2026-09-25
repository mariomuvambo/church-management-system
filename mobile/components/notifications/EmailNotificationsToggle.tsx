import { useState } from "react";
import { View, Text, Switch, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { setEmailNotifications } from "../../services/profile";
import Colors from "../../theme/colors";

type Props = {
    initial: boolean;
    email: string;
};

export default function EmailNotificationsToggle({ initial, email }: Props) {
    const [enabled, setEnabled] = useState(initial);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const toggle = async (value: boolean) => {
        setEnabled(value); // muda logo, e volta atrás se falhar
        setSaving(true);
        setError(null);
        try {
            await setEmailNotifications(value);
        } catch {
            setEnabled(!value);
            setError("Não foi possível guardar. Verifique a ligação.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.card}>
            <View style={styles.row}>
                <View style={styles.icon}>
                    <Ionicons name="mail-outline" size={22} color={Colors.wine} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Receber avisos por email</Text>
                    <Text style={styles.text}>
                        {enabled
                            ? `Avisos da paróquia e sacramentos chegam também a ${email}.`
                            : "Continua a ver todos os avisos na app."}
                    </Text>
                </View>
                <Switch
                    value={enabled}
                    onValueChange={toggle}
                    disabled={saving}
                    trackColor={{ false: Colors.line, true: Colors.gold }}
                    thumbColor={enabled ? Colors.wine : "#f4f3f4"}
                    accessibilityLabel="Receber avisos por email"
                />
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.white,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: 14,
    },
    row: { flexDirection: "row", alignItems: "center", gap: 14 },
    icon: {
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(201,162,74,0.16)",
    },
    title: { fontSize: 16, fontWeight: "600", color: Colors.ink },
    text: { fontSize: 13, color: Colors.muted, marginTop: 2, lineHeight: 18 },
    error: { fontSize: 13, color: Colors.error, marginTop: 8 },
});
