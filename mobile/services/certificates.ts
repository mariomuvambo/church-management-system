import api from "./http";

export type CertificateType = "BAPTISM" | "COMMUNION" | "CONFIRMATION" | "MARRIAGE" | "MEMBER";

export type Certificate = {
    id: number;
    member: number;
    member_name: string;
    member_code: string;
    certificate_type: CertificateType;
    certificate_type_display: string;
    sacrament: number | null;
    sacrament_date: string | null;
    verification_code: string;
    verify_url: string;
    issue_date: string;
    observations: string | null;
    generated: boolean;
    issued_by: number | null;
    issued_by_name: string | null;
    created_at: string;
};

// Nome, ícone (MaterialCommunityIcons) e cor de cada tipo
export const CERTIFICATE_META: Record<CertificateType, { label: string; icon: string; color: string }> = {
    BAPTISM: { label: "Batismo", icon: "water", color: "#3F5FA8" },
    COMMUNION: { label: "Primeira Comunhão", icon: "cup", color: "#A8832F" },
    CONFIRMATION: { label: "Crisma", icon: "fire", color: "#8E2B4A" },
    MARRIAGE: { label: "Matrimónio", icon: "ring", color: "#2F6B4F" },
    MEMBER: { label: "Declaração de membro", icon: "card-account-details-outline", color: "#4A0E1C" },
};

export const CERTIFICATE_ORDER: CertificateType[] = ["BAPTISM", "COMMUNION", "CONFIRMATION", "MARRIAGE", "MEMBER"];

const unwrap = <T>(data: T[] | { results: T[] }): T[] => (Array.isArray(data) ? data : data.results);

export const getCertificates = async (params: { member?: number; type?: CertificateType } = {}): Promise<Certificate[]> => {
    const response = await api.get("/certificates/", { params });
    return unwrap<Certificate>(response.data);
};

export const getCertificate = async (id: number): Promise<Certificate> => {
    const response = await api.get<Certificate>(`/certificates/${id}/`);
    return response.data;
};

export const createCertificate = async (data: {
    member: number;
    certificate_type: CertificateType;
    observations?: string | null;
}): Promise<Certificate> => {
    const response = await api.post<Certificate>("/certificates/", data);
    return response.data;
};

export const deleteCertificate = async (id: number): Promise<void> => {
    await api.delete(`/certificates/${id}/`);
};

/** Link temporário (5 minutos) para abrir o PDF no navegador do telemóvel. */
export const getCertificateDownloadLink = async (id: number): Promise<string> => {
    const response = await api.get<{ url: string }>(`/certificates/${id}/download-link/`);
    return response.data.url;
};