import api from "./http";

export type Group = {
    id: number;
    name: string;
    description: string | null;
    meeting_info: string | null;
    active: boolean;
    member_count: number;
    leaders: { id: number; name: string }[];
    my_membership: { id: number; leadership: boolean } | null;
    created_by: number | null;
    created_at: string;
    updated_at: string;
};

export type GroupInput = {
    name: string;
    description?: string | null;
    meeting_info?: string | null;
    active: boolean;
};

export type GroupMembership = {
    id: number;
    group: number;
    group_name: string;
    member: number;
    member_name: string;
    member_code: string;
    leadership: boolean;
    joined_at: string;
};

export type GroupStats = {
    groups: number;
    memberships: number;
    leaders: number;
    without_leader: number;
};

const unwrap = <T>(data: T[] | { results: T[] }): T[] => (Array.isArray(data) ? data : data.results);

// ---------- Grupos ----------

export const getGroups = async (params: { search?: string; mine?: boolean } = {}): Promise<Group[]> => {
    const response = await api.get("/groups/", {
        params: { search: params.search || undefined, mine: params.mine ? 1 : undefined },
    });
    return unwrap<Group>(response.data);
};

export const getGroup = async (id: number): Promise<Group> => {
    const response = await api.get<Group>(`/groups/${id}/`);
    return response.data;
};

export const createGroup = async (data: GroupInput): Promise<Group> => {
    const response = await api.post<Group>("/groups/", data);
    return response.data;
};

export const updateGroup = async (id: number, data: Partial<GroupInput>): Promise<Group> => {
    const response = await api.patch<Group>(`/groups/${id}/`, data);
    return response.data;
};

export const deleteGroup = async (id: number): Promise<void> => {
    await api.delete(`/groups/${id}/`);
};

export const getGroupStats = async (): Promise<GroupStats> => {
    const response = await api.get<GroupStats>("/groups/dashboard/");
    return response.data;
};

// ---------- O próprio membro ----------

export const joinGroup = async (id: number) => {
    const response = await api.post<{ id: number; leadership: boolean }>(`/groups/${id}/join/`);
    return response.data;
};

export const leaveGroup = async (id: number) => {
    await api.delete(`/groups/${id}/join/`);
};

// ---------- Membros do grupo ----------

export const getGroupMembers = async (groupId: number): Promise<GroupMembership[]> => {
    const response = await api.get("/groups/members/", { params: { group: groupId } });
    return unwrap<GroupMembership>(response.data);
};

export const addGroupMember = async (groupId: number, memberId: number): Promise<GroupMembership> => {
    const response = await api.post<GroupMembership>("/groups/members/", { group: groupId, member: memberId });
    return response.data;
};

export const setLeadership = async (membershipId: number, leadership: boolean): Promise<GroupMembership> => {
    const response = await api.patch<GroupMembership>(`/groups/members/${membershipId}/`, { leadership });
    return response.data;
};

export const removeGroupMember = async (membershipId: number): Promise<void> => {
    await api.delete(`/groups/members/${membershipId}/`);
};