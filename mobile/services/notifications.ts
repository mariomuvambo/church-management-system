import api from "./http";
import type { UserRole } from "../types/members";
import type { AppNotification } from "../types/notifications";

export const getNotifications = async (unreadOnly = false): Promise<AppNotification[]> => {
    const response = await api.get<AppNotification[]>("/notifications/", {
        params: unreadOnly ? { unread: 1 } : undefined,
    });
    return response.data;
};

export const getUnreadCount = async (): Promise<number> => {
    const response = await api.get<{ unread: number }>("/notifications/unread-count/");
    return response.data.unread;
};

export const markNotificationRead = async (id: number) => {
    await api.post(`/notifications/${id}/read/`);
};

export const markAllNotificationsRead = async () => {
    await api.post("/notifications/read-all/");
};

// Aviso da paróquia (secretaria, padre, admin). roles vazio = todos.
export const sendAnnouncement = async (data: { title: string; body: string; roles: UserRole[]; send_email: boolean }) => {
    const response = await api.post<{ sent: number }>("/notifications/announce/", data);
    return response.data.sent;
};

// Usados no próximo passo, quando o app tiver push (development build)
export const registerPushToken = async (token: string, platform: string) => {
    await api.post("/notifications/push-token/", { token, platform });
};

export const unregisterPushToken = async (token: string) => {
    await api.delete("/notifications/push-token/", { data: { token } });
};