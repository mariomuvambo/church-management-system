import api from "./http";
import { getCachedUser, setCachedUser } from "../utils/userCache";

// Liga ou desliga os avisos por email da conta com sessão iniciada
export const setEmailNotifications = async (enabled: boolean) => {
    await api.patch("/auth/update-profile/", { email_notifications: enabled });

    // Atualiza a cache, para os outros ecrãs verem logo o valor novo
    const cached = getCachedUser();
    if (cached) setCachedUser({ ...cached, email_notifications: enabled });
};