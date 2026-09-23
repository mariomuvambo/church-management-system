import type { MemberSummary, UserRole } from "./members";

// accounts.serializers.UserManagementSerializer
export type ManagedUser = {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    telefone: string | null;
    role: UserRole;
    is_active: boolean;
    member: MemberSummary | null;
    date_joined: string;
    last_login: string | null;
};

// Ordem em que os papéis aparecem na lista de escolha
export const ROLE_ORDER: UserRole[] = [
    "ADMIN",
    "PADRE",
    "SECRETARIO",
    "TESOUREIRO",
    "CATEQUISTA",
    "MEMBRO",
];

// O que cada papel permite hoje (manter igual a accounts/permissions.py)
export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
    ADMIN: "Acesso total, incluindo gerir utilizadores e papéis.",
    PADRE: "Regista, edita e desativa membros.",
    SECRETARIO: "Regista e edita membros.",
    TESOUREIRO: "Consulta a lista de membros e os sacramentos.",
    CATEQUISTA: "Consulta a lista de membros e os sacramentos.",
    MEMBRO: "Vê apenas a própria ficha.",
};

// Cor de cada papel nos crachás
export const ROLE_COLORS: Record<UserRole, { bg: string; fg: string }> = {
    ADMIN: { bg: "#4A0E1C", fg: "#FAF6EE" },
    PADRE: { bg: "#5B3A6E", fg: "#FAF6EE" },
    SECRETARIO: { bg: "#3F5FA8", fg: "#FAF6EE" },
    TESOUREIRO: { bg: "#2F6B4F", fg: "#FAF6EE" },
    CATEQUISTA: { bg: "#A8832F", fg: "#FFFFFF" },
    MEMBRO: { bg: "#EFE7DA", fg: "#5A4A3A" },
};