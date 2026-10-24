import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    GoogleSignin,
    isErrorWithCode,
    isSuccessResponse,
    statusCodes,
} from "@react-native-google-signin/google-signin";

import api from "./http";

// O "ID do cliente da Web" do Firebase (o mesmo que o servidor usa para confirmar o login)
const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "";

let configured = false;
function configure() {
    if (!configured) {
        GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
        configured = true;
    }
}

export type GoogleResult =
    | { kind: "loggedIn" }
    | { kind: "pending"; message: string }
    | { kind: "cancelled" }
    | { kind: "error"; message: string };

/**
 * Abre a escolha de conta Google e fala com o servidor.
 * - conta aprovada: guarda os tokens e devolve "loggedIn"
 * - email novo ou pedido à espera: devolve "pending" com a explicação
 */
export async function continueWithGoogle(): Promise<GoogleResult> {
    if (!WEB_CLIENT_ID) {
        return { kind: "error", message: "O login com Google ainda não está configurado nesta versão da app." };
    }
    configure();

    try {
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        // Começa sempre limpo, para a pessoa poder escolher outra conta
        await GoogleSignin.signOut().catch(() => {});

        const response = await GoogleSignin.signIn();
        if (!isSuccessResponse(response)) return { kind: "cancelled" };

        const idToken = response.data.idToken;
        if (!idToken) return { kind: "error", message: "A Google não devolveu a identificação da conta. Tente de novo." };

        try {
            const r = await api.post("/auth/google/", { id_token: idToken });
            if (r.status === 202 || r.data?.status === "pending") {
                return { kind: "pending", message: r.data.detail };
            }
            // Mesmas chaves que o login por email usa (confirme em services/auth.ts)
            await AsyncStorage.multiSet([
                ["access_token", r.data.access],
                ["refresh_token", r.data.refresh],
            ]);
            return { kind: "loggedIn" };
        } catch (err: any) {
            const res = err?.response;
            if (!res) return { kind: "error", message: "Sem ligação ao servidor. Verifique a internet e tente de novo." };
            if (res.status === 403 && res.data?.status === "pending") return { kind: "pending", message: res.data.detail };
            return { kind: "error", message: res.data?.detail ?? "Não foi possível entrar com o Google." };
        } finally {
            // A sessão Google só serve para provar quem é; a sessão da app é a nossa
            GoogleSignin.signOut().catch(() => {});
        }
    } catch (error) {
        if (isErrorWithCode(error)) {
            if (error.code === statusCodes.IN_PROGRESS) return { kind: "cancelled" };
            if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                return {
                    kind: "error",
                    message: "Este telemóvel não tem os serviços da Google. Use o registo com email e senha.",
                };
            }
        }
        return { kind: "error", message: "Não foi possível abrir o login com Google. Tente de novo." };
    }
}