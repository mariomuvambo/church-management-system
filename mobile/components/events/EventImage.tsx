import { useState } from "react";
import { View, Text, Image, Pressable, ActivityIndicator, Alert, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

import { removeEventImage, uploadEventImage, type EventImage as EventImageUrls } from "../../services/eventImages";
import Colors from "../../theme/colors";

type Props = {
    eventId: number;
    image: string | null | undefined;
    canEdit: boolean;
    onChange: (urls: EventImageUrls) => void;
};

// Opções iguais para a galeria e para a câmara: corta no formato de cartaz e reduz a qualidade
const PICK_OPTIONS: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [16, 9],
    quality: 0.7,
};

/**
 * A imagem do evento, no topo do detalhe.
 * Todos a veem; quem gere eventos pode adicionar, trocar e remover.
 */
export default function EventImage({ eventId, image, canEdit, onChange }: Props) {
    const [busy, setBusy] = useState(false);

    const upload = async (asset: ImagePicker.ImagePickerAsset) => {
        setBusy(true);
        try {
            onChange(await uploadEventImage(eventId, asset.uri, asset.mimeType));
        } catch (err: any) {
            const d = err?.response?.data;
            Alert.alert("Não foi possível enviar", d?.image?.[0] ?? d?.detail ?? "Verifique a ligação e tente de novo.");
        } finally {
            setBusy(false);
        }
    };

    const fromGallery = async () => {
        const result = await ImagePicker.launchImageLibraryAsync(PICK_OPTIONS);
        if (!result.canceled && result.assets[0]) upload(result.assets[0]);
    };

    const fromCamera = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Sem acesso à câmara", "Autorize a câmara nas definições do telemóvel, ou escolha uma imagem da galeria.");
            return;
        }
        const result = await ImagePicker.launchCameraAsync(PICK_OPTIONS);
        if (!result.canceled && result.assets[0]) upload(result.assets[0]);
    };

    const choose = () => {
        Alert.alert(image ? "Trocar imagem" : "Adicionar imagem", "De onde vem a imagem?", [
            { text: "Galeria", onPress: fromGallery },
            { text: "Câmara", onPress: fromCamera },
            { text: "Cancelar", style: "cancel" },
        ]);
    };

    const remove = () => {
        Alert.alert("Remover imagem?", "O evento fica sem cartaz.", [
            { text: "Voltar", style: "cancel" },
            {
                text: "Remover",
                style: "destructive",
                onPress: async () => {
                    setBusy(true);
                    try {
                        await removeEventImage(eventId);
                        onChange({ image: null, image_thumb: null });
                    } catch (err: any) {
                        Alert.alert("Não foi possível remover", err?.response?.data?.detail ?? "Tente de novo.");
                    } finally {
                        setBusy(false);
                    }
                },
            },
        ]);
    };

    // Sem imagem e sem permissão para editar: não mostra nada
    if (!image && !canEdit) return null;

    return (
        <View style={styles.wrap}>
            {image ? (
                <Image source={{ uri: image }} style={styles.image} resizeMode="cover" accessibilityLabel="Cartaz do evento" />
            ) : (
                <Pressable onPress={choose} disabled={busy} style={styles.placeholder} accessibilityRole="button">
                    <Ionicons name="image-outline" size={34} color={Colors.goldDark} />
                    <Text style={styles.placeholderText}>Adicionar cartaz ou fotografia</Text>
                </Pressable>
            )}

            {busy && (
                <View style={styles.overlay}>
                    <ActivityIndicator size="large" color={Colors.ivory} />
                    <Text style={styles.overlayText}>A enviar…</Text>
                </View>
            )}

            {canEdit && image && !busy && (
                <View style={styles.actions}>
                    <Pressable onPress={choose} style={styles.action} accessibilityLabel="Trocar imagem">
                        <Ionicons name="camera-outline" size={18} color={Colors.ivory} />
                        <Text style={styles.actionText}>Trocar</Text>
                    </Pressable>
                    <Pressable onPress={remove} style={styles.action} accessibilityLabel="Remover imagem">
                        <Ionicons name="trash-outline" size={18} color={Colors.ivory} />
                    </Pressable>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { borderRadius: 18, overflow: "hidden", marginBottom: 16, backgroundColor: "#F1ECE4" },
    image: { width: "100%", aspectRatio: 16 / 9 },
    placeholder: {
        width: "100%",
        aspectRatio: 16 / 9,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderWidth: 2,
        borderStyle: "dashed",
        borderColor: Colors.gold,
        borderRadius: 18,
        backgroundColor: "rgba(201,162,74,0.08)",
    },
    placeholderText: { fontSize: 15, fontWeight: "700", color: Colors.wine },
    overlay: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "rgba(30,16,48,0.55)" },
    overlayText: { color: Colors.ivory, fontWeight: "700" },
    actions: { position: "absolute", right: 10, bottom: 10, flexDirection: "row", gap: 8 },
    action: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, height: 36, borderRadius: 18, backgroundColor: "rgba(30,16,48,0.7)" },
    actionText: { color: Colors.ivory, fontWeight: "700", fontSize: 13 },
});