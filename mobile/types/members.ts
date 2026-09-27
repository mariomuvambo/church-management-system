// Espelha accounts.User.Role no Django
export type UserRole =
    | "ADMIN"
    | "PADRE"
    | "SECRETARIO"
    | "TESOUREIRO"
    | "CATEQUISTA"
    | "MEMBRO";

export type Gender = "M" | "F";

export type MaritalStatus =
    | "SINGLE"
    | "MARRIED"
    | "DIVORCED"
    | "WIDOWED";

// accounts.serializers.MemberSummarySerializer
export type MemberSummary = {
    id: number;
    member_code: string;
    full_name: string;
    active: boolean;
};

// accounts.serializers.UserSerializer (resposta de /auth/me/)
export type CurrentUser = {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    telefone: string | null;
    role: UserRole;
    member: MemberSummary | null;
    email_notifications: boolean;
};

// members.serializers.MemberSerializer
export type Member = {
    id: number;
    member_code: string;
    user: number | null;
    user_email: string | null;
    user_role: UserRole | null;
    first_name: string;
    last_name: string;
    full_name: string;
    gender: Gender;
    birth_date: string | null; // "AAAA-MM-DD"
    marital_status: MaritalStatus;
    phone: string | null;
    email: string | null;
    profession: string | null;
    address: string | null;
    family: number | null;
    family_name: string | null;
    active: boolean;
    notes: string | null;
    created_at: string;
    updated_at: string;
};

// Campos que o app pode enviar ao criar/editar (os read_only ficam de fora)
export type MemberInput = {
    first_name: string;
    last_name: string;
    gender: Gender;
    birth_date?: string | null;
    marital_status?: MaritalStatus;
    phone?: string | null;
    email?: string | null;
    profession?: string | null;
    address?: string | null;
    family?: number | null;
    active?: boolean;
    notes?: string | null;
};

// Rótulos para mostrar nos ecrãs
export const ROLE_LABELS: Record<UserRole, string> = {
    ADMIN: "Administrador",
    PADRE: "Padre",
    SECRETARIO: "Secretário",
    TESOUREIRO: "Tesoureiro",
    CATEQUISTA: "Catequista",
    MEMBRO: "Membro",
};

export const GENDER_LABELS: Record<Gender, string> = {
    M: "Masculino",
    F: "Feminino",
};

export const MARITAL_STATUS_LABELS: Record<MaritalStatus, string> = {
    SINGLE: "Solteiro",
    MARRIED: "Casado",
    DIVORCED: "Divorciado",
    WIDOWED: "Viúvo",
};

export const ACCESS_STATUS_LABELS: Record<"none" | "pending" | "active" | "disabled", string> = {
    none: "Nenhum",
    pending: "Pendente",
    active: "Ativo",
    disabled: "Desativado"
};