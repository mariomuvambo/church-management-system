import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import EventForm from "../../../components/events/EventForm";
import EventImage from "../../../components/events/EventImage";
import MemberFormScreen from "../../../components/members/MemberFormScreen";
import { getEvent, updateEvent, type ParishEvent } from "../../../services/events";
import Colors from "../../../theme/colors";

export default function EditEventScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const eventId = Number(id);

    const [event, setEvent] = useState<ParishEvent | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const load = () => {
        setLoading(true);
        setFailed(false);
        getEvent(eventId)
            .then(setEvent)
            .catch(() => setFailed(true))
            .finally(() => setLoading(false));
    };

    useEffect(load, [eventId]);

    return (
        <MemberFormScreen
            title="Editar evento"
            subtitle={event?.title ?? "A carregar…"}
            loading={loading}
            blockedText="Só a secretaria, o padre ou um administrador pode editar eventos."
        >
            {({ setDirty }) =>
                failed || !event ? (
                    <View style={styles.error}>
                        <Ionicons name="cloud-offline-outline" size={36} color={Colors.muted} />
                        <Text style={styles.errorText}>Não foi possível carregar este evento.</Text>
                        <Pressable style={styles.retry} onPress={load}>
                            <Text style={styles.retryText}>Tentar de novo</Text>
                        </Pressable>
                    </View>
                ) : (
                    <View>
                    <Text style={styles.imageTitle}>Cartaz ou fotografia</Text>
                    <EventImage
                        eventId={event.id}
                        image={event.image}
                        canEdit
                        onChange={(urls) => setEvent((e) => (e ? { ...e, ...urls } : e))}
                    />
                    <EventForm
                        initial={event}
                        submitLabel="Guardar alterações"
                        onDirtyChange={setDirty}
                        onSubmit={async (data) => {
                            await updateEvent(eventId, data);
                            setDirty(false);
                            router.back();
                        }}
                    />
                    </View>
                )
            }
        </MemberFormScreen>
    );
}

const styles = StyleSheet.create({
    error: { alignItems: "center", paddingTop: 60, gap: 12 },
    imageTitle: { fontSize: 15, fontWeight: "700", color: Colors.wine, marginTop: 20, marginBottom: 8, marginLeft: 4 },
    errorText: { fontSize: 15, color: Colors.muted, textAlign: "center" },
    retry: { height: 46, paddingHorizontal: 20, borderRadius: 14, backgroundColor: Colors.wine, alignItems: "center", justifyContent: "center" },
    retryText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },
});