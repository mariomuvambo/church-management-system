import api from "./http";

export type PaymentMethod = "CASH" | "MPESA" | "EMOLA" | "BANK";

export type Contribution = {
    id: number;
    receipt_number: string;
    member: number;
    member_name: string;
    member_code: string;
    category: number;
    category_name: string;
    amount: string; // o Django envia decimais como texto: "1500.00"
    contribution_date: string;
    payment_method: PaymentMethod;
    payment_method_display: string;
    notes: string | null;
    created_by: number | null;
    created_by_name: string | null;
    created_at: string;
};

export type ContributionInput = {
    member: number;
    category: number;
    amount: string;
    contribution_date: string;
    payment_method: PaymentMethod;
    notes?: string | null;
};

export type ContributionCategory = {
    id: number;
    name: string;
    description: string | null;
    active: boolean;
};

export type ContributionStats = {
    total_contributions: string | number;
    this_month: string | number;
    this_month_count: number;
    contributors: number;
    by_category: { category_name: string; total: string | number; count: number }[];
};

export const PAYMENT_META: Record<PaymentMethod, { label: string; icon: string }> = {
    CASH: { label: "Dinheiro", icon: "cash-outline" },
    MPESA: { label: "M-Pesa", icon: "phone-portrait-outline" },
    EMOLA: { label: "e-Mola", icon: "phone-portrait-outline" },
    BANK: { label: "Transferência", icon: "business-outline" },
};

export const PAYMENT_ORDER: PaymentMethod[] = ["CASH", "MPESA", "EMOLA", "BANK"];

const unwrap = <T>(data: T[] | { results: T[] }): T[] => (Array.isArray(data) ? data : data.results);

export const getContributions = async (
    params: { month?: number; year?: number; category?: number; member?: number; search?: string } = {}
): Promise<Contribution[]> => {
    const response = await api.get("/contributions/", { params });
    return unwrap<Contribution>(response.data);
};

export const getContribution = async (id: number): Promise<Contribution> => {
    const response = await api.get<Contribution>(`/contributions/${id}/`);
    return response.data;
};

export const createContribution = async (data: ContributionInput): Promise<Contribution> => {
    const response = await api.post<Contribution>("/contributions/", data);
    return response.data;
};

export const updateContribution = async (id: number, data: Partial<ContributionInput>): Promise<Contribution> => {
    const response = await api.patch<Contribution>(`/contributions/${id}/`, data);
    return response.data;
};

export const deleteContribution = async (id: number): Promise<void> => {
    await api.delete(`/contributions/${id}/`);
};

export const getContributionStats = async (): Promise<ContributionStats> => {
    const response = await api.get<ContributionStats>("/contributions/dashboard/");
    return response.data;
};

export const getContributionCategories = async (onlyActive = true): Promise<ContributionCategory[]> => {
    const response = await api.get("/contributions/categories/", { params: onlyActive ? { active: 1 } : undefined });
    return unwrap<ContributionCategory>(response.data);
};

// ---------- Gestão das categorias (tesouraria) ----------

export type CategoryInput = { name: string; description?: string | null; active?: boolean };

export const createContributionCategory = async (data: CategoryInput): Promise<ContributionCategory> => {
    const response = await api.post<ContributionCategory>("/contributions/categories/", data);
    return response.data;
};

export const updateContributionCategory = async (id: number, data: Partial<CategoryInput>): Promise<ContributionCategory> => {
    const response = await api.patch<ContributionCategory>(`/contributions/categories/${id}/`, data);
    return response.data;
};

export const deleteContributionCategory = async (id: number): Promise<void> => {
    await api.delete(`/contributions/categories/${id}/`);
};