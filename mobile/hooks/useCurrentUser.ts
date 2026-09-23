import { useEffect, useState } from "react";
import { getCurrentUser } from "../services/members";
import { getCachedUser, setCachedUser } from "../utils/userCache";
import type { CurrentUser } from "../types/members";

// Reexporta para os ecrãs que já importam daqui (ex.: profile.tsx)
export { clearCurrentUserCache } from "../utils/userCache";

export function useCurrentUser() {
    const [user, setUser] = useState<CurrentUser | null>(getCachedUser());
    const [loading, setLoading] = useState(!getCachedUser());

    useEffect(() => {
        if (getCachedUser()) return;

        getCurrentUser()
            .then((data) => {
                setCachedUser(data);
                setUser(data);
            })
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    return { user, loading };
}