import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";
import { getUnreadCount } from "../services/notifications";

/**
 * Um só contador para a app inteira.
 * Vários sinos (um por ecrã) leem o mesmo valor, e pedidos feitos ao
 * mesmo tempo são juntados num só. Antes, cada sino fazia o seu pedido.
 */

const POLL_MS = 60_000;
const MIN_GAP_MS = 5_000; // não pede de novo se o último pedido foi há menos de 5 s

let count = 0;
let lastFetch = 0;
let inFlight: Promise<void> | null = null;
const listeners = new Set<(n: number) => void>();

const publish = (n: number) => {
    count = n;
    listeners.forEach((fn) => fn(n));
};

async function fetchShared(force = false) {
    if (inFlight) return inFlight;
    if (!force && Date.now() - lastFetch < MIN_GAP_MS) return;

    inFlight = (async () => {
        try {
            publish(await getUnreadCount());
            lastFetch = Date.now();
        } catch {
            // Sem ligação: mantém o último valor
        } finally {
            inFlight = null;
        }
    })();
    return inFlight;
}

/** Para o ecrã de notificações acertar o número logo depois de marcar como lido. */
export const setUnreadCount = (n: number) => publish(Math.max(0, n));
export const refreshUnreadCount = () => fetchShared(true);

// Um só temporizador e um só ouvinte de "voltar à app", ligados enquanto houver sinos
let timer: ReturnType<typeof setInterval> | null = null;
let appStateSub: { remove: () => void } | null = null;

function start() {
    if (!timer) timer = setInterval(() => fetchShared(), POLL_MS);
    if (!appStateSub) {
        appStateSub = AppState.addEventListener("change", (state) => {
            if (state === "active") fetchShared();
        });
    }
}

function stop() {
    if (listeners.size > 0) return;
    if (timer) clearInterval(timer);
    timer = null;
    appStateSub?.remove();
    appStateSub = null;
}

export function useUnreadCount() {
    const [value, setValue] = useState(count);

    useEffect(() => {
        listeners.add(setValue);
        start();
        return () => {
            listeners.delete(setValue);
            stop();
        };
    }, []);

    // Ao abrir um ecrã, atualiza (se não houve pedido há poucos segundos)
    useFocusEffect(
        useCallback(() => {
            fetchShared();
        }, [])
    );

    return { count: value, refresh: refreshUnreadCount };
}