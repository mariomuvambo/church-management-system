import api from "./http";

export type EventStatus = "PLANNED" | "ONGOING" | "COMPLETED" | "CANCELLED";

export type ParishEvent = {
    id: number;
    title: string;
    description: string | null;
    start_date: string;
    end_date: string;
    location: string;
    organizer: string | null;
    status: EventStatus;
    status_display: string;
    active: boolean;
    participant_count: number;
    attended_count: number;
    my_participation: { id: number; attended: boolean } | null;
    image: string | null;
    image_thumb: string | null;
    created_by: number | null;
    created_at: string;
    updated_at: string;
};

export type EventInput = {
    title: string;
    description?: string | null;
    start_date: string;
    end_date: string;
    location: string;
    organizer?: string | null;
    status: EventStatus;
};

export type Participant = {
    id: number;
    event: number;
    event_title: string;
    member: number;
    member_name: string;
    member_code: string;
    attended: boolean;
    notes: string | null;
    registered_at: string;
};

export type EventStats = {
    events: number;
    upcoming: number;
    participants: number;
    attendance_rate: number;
};

export const STATUS_META: Record<EventStatus, { label: string; color: string; bg: string }> = {
    PLANNED: { label: "Planeado", color: "#3F5FA8", bg: "rgba(63,95,168,0.12)" },
    ONGOING: { label: "A decorrer", color: "#2F6B4F", bg: "rgba(47,107,79,0.12)" },
    COMPLETED: { label: "Concluído", color: "#7A6A5A", bg: "#F1ECE4" },
    CANCELLED: { label: "Cancelado", color: "#B3261E", bg: "rgba(179,38,30,0.10)" },
};

export const STATUS_ORDER: EventStatus[] = ["PLANNED", "ONGOING", "COMPLETED", "CANCELLED"];

const unwrap = <T>(data: T[] | { results: T[] }): T[] => (Array.isArray(data) ? data : data.results);

// ---------- Eventos ----------

export const getEvents = async (
    params: { when?: "upcoming" | "past"; status?: EventStatus; search?: string } = {}
): Promise<ParishEvent[]> => {
    const response = await api.get("/events/", { params });
    return unwrap<ParishEvent>(response.data);
};

export const getEvent = async (id: number): Promise<ParishEvent> => {
    const response = await api.get<ParishEvent>(`/events/${id}/`);
    return response.data;
};

export const createEvent = async (data: EventInput): Promise<ParishEvent> => {
    const response = await api.post<ParishEvent>("/events/", data);
    return response.data;
};

export const updateEvent = async (id: number, data: Partial<EventInput>): Promise<ParishEvent> => {
    const response = await api.patch<ParishEvent>(`/events/${id}/`, data);
    return response.data;
};

export const deleteEvent = async (id: number): Promise<void> => {
    await api.delete(`/events/${id}/`);
};

export const getEventStats = async (): Promise<EventStats> => {
    const response = await api.get<EventStats>("/events/dashboard/");
    return response.data;
};

// ---------- Inscrição do próprio membro ----------

export const joinEvent = async (id: number) => {
    const response = await api.post<{ id: number; attended: boolean }>(`/events/${id}/join/`);
    return response.data;
};

export const leaveEvent = async (id: number) => {
    await api.delete(`/events/${id}/join/`);
};

// ---------- Participantes (equipa) ----------

export const getParticipants = async (eventId: number): Promise<Participant[]> => {
    const response = await api.get("/events/participants/", { params: { event: eventId } });
    return unwrap<Participant>(response.data);
};

export const addParticipant = async (eventId: number, memberId: number): Promise<Participant> => {
    const response = await api.post<Participant>("/events/participants/", { event: eventId, member: memberId });
    return response.data;
};

export const setAttendance = async (participantId: number, attended: boolean): Promise<Participant> => {
    const response = await api.patch<Participant>(`/events/participants/${participantId}/`, { attended });
    return response.data;
};

export const removeParticipant = async (participantId: number): Promise<void> => {
    await api.delete(`/events/participants/${participantId}/`);
};