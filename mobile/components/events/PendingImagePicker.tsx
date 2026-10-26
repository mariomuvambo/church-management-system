import { View, Text, Image, Pressable, Alert, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

import Colors from "../../theme/colors";

export type PendingImage = ImagePicker.ImagePickerAsset;

type Props = {
    value: PendingImage | null;
    onChange: (image: PendingImage | null) => void;
};

const PICK_OPTIONS: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [16, 9],
    quality: 0.7,
};

/**
 * Escolher o cartaz ANTES de o evento ser criado.
 * A imagem fica só no telemóvel; é enviada logo a seguir a "Criar evento".
 */
export default function PendingImagePicker({ value, onChange }: Props) {
    const fromGallery = async () => {
        const r = await ImagePicker.launchImageLibraryAsync(PICK_OPTIONS);
        if (!r.canceled && r.assets[0]) onChange(r.assets[0]);
    };

    const fromCamera = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Sem acesso à câmara", "Autorize a câmara nas definições do telemóvel, ou escolha uma imagem da galeria.");
            return;
        }
        const r = await ImagePicker.launchCameraAsync(PICK_OPTIONS);
        if (!r.canceled && r.assets[0]) onChange(r.assets[0]);
    };

    const choose = () => {
        Alert.alert(value ? "Trocar cartaz" : "Adicionar cartaz", "De onde vem a imagem?", [
            { text: "Galeria", onPress: fromGallery },
            { text: "Câmara", onPress: fromCamera },
            { text: "Cancelar", style: "cancel" },
        ]);
    };

    return (
        <View>
            <View style={styles.head}>
                <Text style={styles.title}>Cartaz ou fotografia</Text>
                <Text style={styles.hint}>opcional</Text>
            </View>

            {value ? (
                <View style={styles.wrap}>
                    <Image source={{ uri: value.uri }} style={styles.image} resizeMode="cover" accessibilityLabel="Cartaz escolhido" />
                    <View style={styles.actions}>
                        <Pressable onPress={choose} style={styles.action} accessibilityLabel="Trocar cartaz">
                            <Ionicons name="camera-outline" size={18} color={Colors.ivory} />
                            <Text style={styles.actionText}>Trocar</Text>
                        </Pressable>
                        <Pressable onPress={() => onChange(null)} style={styles.action} accessibilityLabel="Tirar cartaz">
                            <Ionicons name="close" size={18} color={Colors.ivory} />
                        </Pressable>
                    </View>
                </View>
            ) : (
                <Pressable onPress={choose} style={styles.placeholder} accessibilityRole="button">
                    <Ionicons name="image-outline" size={30} color={Colors.goldDark} />
                    <Text style={styles.placeholderText}>Escolher cartaz ou fotografia</Text>
                    <Text style={styles.placeholderHint}>Pode também adicionar mais tarde</Text>
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    head: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: 20, marginBottom: 8, marginHorizontal: 4 },
    title: { fontSize: 15, fontWeight: "700", color: Colors.wine },
    hint: { fontSize: 12, color: Colors.muted },
    wrap: { borderRadius: 18, overflow: "hidden", backgroundColor: "#F1ECE4" },
    image: { width: "100%", aspectRatio: 16 / 9 },
    placeholder: {
        width: "100%",
        aspectRatio: 16 / 9,
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        borderWidth: 2,
        borderStyle: "dashed",
        borderColor: Colors.gold,
        borderRadius: 18,
        backgroundColor: "rgba(201,162,74,0.08)",
    },
    placeholderText: { fontSize: 15, fontWeight: "700", color: Colors.wine },
    placeholderHint: { fontSize: 12, color: Colors.muted },
    actions: { position: "absolute", right: 10, bottom: 10, flexDirection: "row", gap: 8 },
    action: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, height: 36, borderRadius: 18, backgroundColor: "rgba(30,16,48,0.7)" },
    actionText: { color: Colors.ivory, fontWeight: "700", fontSize: 13 },
});