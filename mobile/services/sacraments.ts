import api from "./http";

export type SacramentType = "BAPTISM" | "COMMUNION" | "CONFIRMATION" | "MARRIAGE";

export type Sacrament = {
    id: number;
    member: number;
    member_name: string;
    member_code: string;
    sacrament_type: SacramentType;
    sacrament_type_display: string;
    date: string;
    celebrant: string;
    book: string | null;
    page: string | null;
    number: string | null;
    observations: string | null;
    created_by: number | null;
    created_by_name: string | null;
    created_at: string;
    updated_at: string;
};

export type SacramentInput = {
    member: number;
    sacrament_type: SacramentType;
    date: string;
    celebrant: string;
    book?: string | null;
    page?: string | null;
    number?: string | null;
    observations?: string | null;
};

export type SacramentStats = {
    baptisms: number;
    communions: number;
    confirmations: number;
    marriages: number;
    total: number;
    this_year: number;
};

// Nome, ícone (MaterialCommunityIcons) e cor de cada sacramento
export const SACRAMENT_META: Record<
    SacramentType,
    { label: string; short: string; icon: string; color: string; statKey: keyof SacramentStats }
> = {
    BAPTISM: { label: "Batismo", short: "Batismos", icon: "water", color: "#3F5FA8", statKey: "baptisms" },
    COMMUNION: { label: "Primeira Comunhão", short: "Comunhões", icon: "cup", color: "#A8832F", statKey: "communions" },
    CONFIRMATION: { label: "Crisma", short: "Crismas", icon: "fire", color: "#8E2B4A", statKey: "confirmations" },
    MARRIAGE: { label: "Matrimónio", short: "Casamentos", icon: "ring", color: "#2F6B4F", statKey: "marriages" },
};

export const SACRAMENT_ORDER: SacramentType[] = ["BAPTISM", "COMMUNION", "CONFIRMATION", "MARRIAGE"];

const unwrap = <T>(data: T[] | { results: T[] }): T[] => (Array.isArray(data) ? data : data.results);

export const getSacraments = async (
    params: { type?: SacramentType; member?: number; search?: string } = {}
): Promise<Sacrament[]> => {
    const response = await api.get("/sacraments/", { params });
    return unwrap<Sacrament>(response.data);
};

export const getSacrament = async (id: number): Promise<Sacrament> => {
    const response = await api.get<Sacrament>(`/sacraments/${id}/`);
    return response.data;
};

export const getSacramentStats = async (): Promise<SacramentStats> => {
    const response = await api.get<SacramentStats>("/sacraments/dashboard/");
    return response.data;
};

export const createSacrament = async (data: SacramentInput): Promise<Sacrament> => {
    const response = await api.post<Sacrament>("/sacraments/", data);
    return response.data;
};

export const updateSacrament = async (id: number, data: Partial<SacramentInput>): Promise<Sacrament> => {
    const response = await api.patch<Sacrament>(`/sacraments/${id}/`, data);
    return response.data;
};

export const deleteSacrament = async (id: number): Promise<void> => {
    await api.delete(`/sacraments/${id}/`);
};