import type { CurrentUser } from "../types/members";

// Cache em memória do utilizador logado. Não importa serviços,
// para poder ser usada pelo http.ts sem criar ciclos.
let cachedUser: CurrentUser | null = null;

export const getCachedUser = () => cachedUser;

export const setCachedUser = (user: CurrentUser | null) => {
    cachedUser = user;
};

export const clearCurrentUserCache = () => {
    cachedUser = null;
};