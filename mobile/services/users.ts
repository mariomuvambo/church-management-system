import api from "./http";
import type { UserRole } from "../types/members";
import type { ManagedUser } from "../types/users";

const unwrapList = <T>(data: T[] | { results: T[] }): T[] =>
    Array.isArray(data) ? data : data.results;

export const getUsers = async (): Promise<ManagedUser[]> => {
    const response = await api.get("/auth/users/");
    return unwrapList<ManagedUser>(response.data);
};

export const updateUser = async (
    id: number,
    data: { role?: UserRole; is_active?: boolean }
): Promise<ManagedUser> => {
    const response = await api.patch<ManagedUser>(`/auth/users/${id}/`, data);
    return response.data;
};