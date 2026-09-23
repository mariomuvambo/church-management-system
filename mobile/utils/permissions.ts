import type { UserRole } from "../types/members";

// Quem pode criar, editar e eliminar membros.
// ATENÇÃO: isto só esconde botões no app. O backend TEM de aplicar a mesma
// regra (passo 4), senão qualquer pessoa com token pode chamar a API.
export const MEMBER_MANAGER_ROLES: UserRole[] = ["ADMIN", "PADRE", "SECRETARIO"];

export const canManageMembers = (role?: UserRole | null): boolean =>
    !!role && MEMBER_MANAGER_ROLES.includes(role);