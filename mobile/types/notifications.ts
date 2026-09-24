export type NotificationKind = "ANNOUNCEMENT" | "EVENT" | "SACRAMENT" | "ACCOUNT" | "SYSTEM";

export type AppNotification = {
    id: number;
    kind: NotificationKind;
    title: string;
    body: string;
    data: { route?: string; [key: string]: unknown };
    read: boolean;
    created_at: string;
};