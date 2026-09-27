import api from "./http";
import type { CurrentUser, Member, MemberInput } from "../types/members"; 

// Se o DRF tiver paginação ativa, a lista vem em { results: [...] }.
// Esta função aceita os dois formatos.
const unwrapList = <T>(data: T[] | { results: T[] }): T[] =>
    Array.isArray(data) ? data : data.results;

// Utilizador logado + membro ligado (GET /auth/me/)
export const getCurrentUser = async (): Promise<CurrentUser> => {
    const response = await api.get<CurrentUser>("/auth/me/");
    return response.data;
};

export const getMembers = async (): Promise<Member[]> => { 
    const response = await api.get("/members/");
    return unwrapList<Member>(response.data);
};

export const searchMembers = async (search: string): Promise<Member[]> => {
    const response = await api.get("/members/", {
        params: { search },
    });
    return unwrapList<Member>(response.data);
};

export const getMember = async (id: number): Promise<Member> => {
    const response = await api.get<Member>(`/members/${id}/`);
    return response.data;
};

export const createMember = async (data: MemberInput): Promise<Member> => {
    const response = await api.post<Member>("/members/", data);
    return response.data;
};

export const updateMember = async (
    id: number,
    data: Partial<MemberInput>
): Promise<Member> => {
    const response = await api.patch<Member>(`/members/${id}/`, data);
    return response.data;
};

export const deleteMember = async (id: number): Promise<void> => {
    await api.delete(`/members/${id}/`);
};

export const getMemberSacraments = async (id: number) => {
    const response = await api.get(`/members/${id}/sacraments/`);
    return response.data;
};

export type InviteResult = {
    status: "pending" | "active";
    email: string;
    code?: string;
    expires_at?: string;
    email_sent?: boolean;
    detail: string;
};

export const inviteMember = async (id: number): Promise<InviteResult> => {
    const response = await api.post<InviteResult>(`/members/${id}/invite/`);
    return response.data;
};