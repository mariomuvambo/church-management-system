import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";
import { getUnreadCount } from "../services/notifications";

const POLL_MS = 60_000;

// Contador de não lidas: atualiza ao abrir o ecrã, ao voltar à app e a cada minuto
export function useUnreadCount() {
    const [count, setCount] = useState(0);
    const timer = useRef<ReturnType<typeof setInterval> | null>(null);

    const refresh = useCallback(async () => {
        try {
            setCount(await getUnreadCount());
        } catch {
            // Sem ligação: mantém o último valor
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            refresh();
            timer.current = setInterval(refresh, POLL_MS);
            return () => {
                if (timer.current) clearInterval(timer.current);
            };
        }, [refresh])
    );

    useEffect(() => {
        const sub = AppState.addEventListener("change", (state) => {
            if (state === "active") refresh();
        });
        return () => sub.remove();
    }, [refresh]);

    return { count, refresh };
}