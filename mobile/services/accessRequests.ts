import api from "./http";
import type { UserRole } from "../types/members";

export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export type AccessRequest = {
    id: number;
    first_name: string;
    last_name: string;
    full_name: string;
    email: string;
    auth_provider: "EMAIL" | "GOOGLE";
    approval_status: ApprovalStatus;
    signup_phone: string;
    signup_note: string;
    rejection_reason: string;
    date_joined: string;
    approved_at: string | null;
    matching_members: { id: number; full_name: string; member_code: string }[];
};

export type ApproveInput = {
    role: UserRole;
    member?: number | null;
    create_member?: boolean;
    gender?: "M" | "F";
};

const unwrap = <T>(data: T[] | { results: T[] }): T[] => (Array.isArray(data) ? data : data.results);

/** Registo público: cria o pedido de acesso (sem login). */
export const signup = async (data: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    phone?: string;
    note?: string;
}): Promise<{ detail: string }> => {
    const response = await api.post("/auth/signup/", data);
    return response.data;
};

export const getAccessRequests = async (status: ApprovalStatus = "PENDING"): Promise<AccessRequest[]> => {
    const response = await api.get("/auth/requests/", { params: { status } });
    return unwrap<AccessRequest>(response.data);
};

export const getPendingRequestsCount = async (): Promise<number> => {
    const response = await api.get<{ pending: number }>("/auth/requests/count/");
    return response.data.pending;
};

export const approveRequest = async (id: number, data: ApproveInput): Promise<AccessRequest> => {
    const response = await api.post<AccessRequest>(`/auth/requests/${id}/approve/`, data);
    return response.data;
};

export const rejectRequest = async (id: number, reason: string): Promise<AccessRequest> => {
    const response = await api.post<AccessRequest>(`/auth/requests/${id}/reject/`, { reason });
    return response.data;
};