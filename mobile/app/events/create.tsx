import { useState } from "react";
import { Alert, View } from "react-native";
import { router } from "expo-router";

import EventForm from "../../components/events/EventForm";
import PendingImagePicker, { type PendingImage } from "../../components/events/PendingImagePicker";
import MemberFormScreen from "../../components/members/MemberFormScreen";
import { createEvent } from "../../services/events";
import { uploadEventImage } from "../../services/eventImages";

export default function CreateEventScreen() {
    const [image, setImage] = useState<PendingImage | null>(null);

    return (
        <MemberFormScreen
            title="Novo evento"
            subtitle="A comunidade recebe um aviso"
            blockedText="Só a secretaria, o padre ou um administrador pode criar eventos."
        >
            {({ setDirty }) => (
                <View>
                    <PendingImagePicker
                        value={image}
                        onChange={(img) => {
                            setImage(img);
                            if (img) setDirty(true);
                        }}
                    />

                    <EventForm
                        submitLabel={image ? "Criar evento com cartaz" : "Criar evento"}
                        onDirtyChange={(dirty) => setDirty(dirty || !!image)}
                        onSubmit={async (data) => {
                            // 1. Cria o evento (se falhar, o formulário mostra o erro como sempre)
                            const created = await createEvent(data);
                            setDirty(false);

                            // 2. Envia o cartaz. Se falhar, o evento já existe: avisa e segue.
                            if (image) {
                                try {
                                    await uploadEventImage(created.id, image.uri, image.mimeType);
                                } catch (err: any) {
                                    const d = err?.response?.data;
                                    Alert.alert(
                                        "Evento criado, sem cartaz",
                                        (d?.image?.[0] ?? d?.detail ?? "O cartaz não foi enviado.") +
                                            " Pode adicioná-lo no detalhe do evento."
                                    );
                                }
                            }

                            router.replace(`/events/${created.id}`);
                        }}
                    />
                </View>
            )}
        </MemberFormScreen>
    );
}