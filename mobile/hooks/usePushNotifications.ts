import { useEffect } from "react";
import { Platform } from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

import { registerPushToken } from "../services/notifications";
import Colors from "../theme/colors";

const PUSH_TOKEN_KEY = "push_token";

// No navegador (versão web) não há notificações push: tudo o que é de push fica desligado
const IS_WEB = Platform.OS === "web";

// Como mostrar uma notificação que chega com a app aberta
if (!IS_WEB) {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    });
}

// No Expo Go em Android o push remoto não existe (SDK 53+): não tentamos
const isExpoGo = Constants.executionEnvironment === "storeClient";

async function getPushToken(): Promise<string | null> {
    if (IS_WEB) return null;
    if (!Device.isDevice) return null; // emuladores sem Google Play não recebem push
    if (isExpoGo && Platform.OS === "android") return null;

    if (Platform.OS === "android") {
        // O canal define o som, a vibração e a importância no Android.
        // O id "default" tem de ser igual ao channelId que o backend envia.
        await Notifications.setNotificationChannelAsync("default", {
            name: "Avisos da paróquia",
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: Colors.gold,
        });
    }

    const { status: current } = await Notifications.getPermissionsAsync();
    let status = current;
    if (status !== "granted") {
        status = (await Notifications.requestPermissionsAsync()).status;
    }
    if (status !== "granted") return null;

    const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    if (!projectId) {
        console.warn("Push: falta o projectId. Corra `eas init` na pasta mobile.");
        return null;
    }

    return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

/** Regista este telemóvel no servidor. Chame depois de o utilizador entrar. */
export async function registerDeviceForPush() {
    try {
        const loggedIn = await AsyncStorage.getItem("access_token");
        if (!loggedIn) return;

        const token = await getPushToken();
        if (!token) return;

        await registerPushToken(token, Platform.OS);
        await AsyncStorage.setItem(PUSH_TOKEN_KEY, token);
    } catch (err) {
        // Falhar o push nunca deve impedir o uso da app
        console.warn("Push: não foi possível registar o telemóvel", err);
    }
}

export const getSavedPushToken = () => AsyncStorage.getItem(PUSH_TOKEN_KEY);
export const clearSavedPushToken = () => AsyncStorage.removeItem(PUSH_TOKEN_KEY);

/** Abre o ecrã certo quando o utilizador toca numa notificação (só Android e iPhone). */
function useNativePushNavigation() {
    const lastResponse = Notifications.useLastNotificationResponse();

    useEffect(() => {
        const route = lastResponse?.notification.request.content.data?.route;
        if (typeof route === "string" && route.startsWith("/")) {
            router.push(route as any);
        }
    }, [lastResponse]);
}

// No navegador não existe "última notificação tocada": usamos uma versão vazia.
// A escolha é fixa para cada plataforma, por isso respeita as regras dos hooks do React.
export const usePushNavigation: () => void = IS_WEB ? () => {} : useNativePushNavigation;