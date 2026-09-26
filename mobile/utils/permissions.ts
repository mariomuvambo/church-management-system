import type { UserRole } from "../types/members";

// ATENÇÃO: isto só decide o que o app MOSTRA. O backend tem de aplicar
// as mesmas regras, senão qualquer pessoa com token chama a API.

const has = (roles: UserRole[]) => (role?: UserRole | null): boolean =>
    !!role && roles.includes(role);

// Criar e editar membros, convidar, enviar avisos
export const MEMBER_MANAGER_ROLES: UserRole[] = ["ADMIN", "PADRE", "SECRETARIO"];
export const canManageMembers = has(MEMBER_MANAGER_ROLES);

// Desativar membros
export const MEMBER_DELETE_ROLES: UserRole[] = ["ADMIN", "PADRE"];
export const canDeleteMembers = has(MEMBER_DELETE_ROLES);

// Ver os números da comunidade (membros, famílias, sacramentos…)
export const STAFF_ROLES: UserRole[] = ["ADMIN", "PADRE", "SECRETARIO", "TESOUREIRO", "CATEQUISTA"];
export const isParishStaff = has(STAFF_ROLES);

// Ver saldo, receitas, despesas e metas
export const FINANCE_ROLES: UserRole[] = ["ADMIN", "PADRE", "TESOUREIRO"];
export const canSeeFinance = has(FINANCE_ROLES);

// Apagar registos financeiros
export const FINANCE_DELETE_ROLES: UserRole[] = ["ADMIN", "TESOUREIRO"];
export const canDeleteFinance = has(FINANCE_DELETE_ROLES);