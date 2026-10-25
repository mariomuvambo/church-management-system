import api from "./http";

export type EventImage = { image: string | null; image_thumb: string | null };

/** Envia (ou troca) a imagem de um evento. O uri vem do expo-image-picker. */
export async function uploadEventImage(eventId: number, uri: string, mimeType?: string | null): Promise<EventImage> {
    const type = mimeType && mimeType.startsWith("image/") ? mimeType : "image/jpeg";
    const ext = type.split("/")[1] === "png" ? "png" : type.split("/")[1] === "webp" ? "webp" : "jpg";

    const form = new FormData();
    // O React Native aceita este formato { uri, name, type } para enviar ficheiros
    form.append("image", { uri, name: `evento_${eventId}.${ext}`, type } as any);

    const response = await api.post<EventImage>(`/events/${eventId}/image/`, form, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000, // fotografias em dados móveis podem demorar
    });
    return response.data;
}

export async function removeEventImage(eventId: number): Promise<void> {
    await api.delete(`/events/${eventId}/image/`);
}