import AsyncStorage from "@react-native-async-storage/async-storage";
import { unregisterPushToken } from "./notifications";
import { clearSavedPushToken, getSavedPushToken } from "../hooks/usePushNotifications";

export const logout = async () => {
  // Primeiro remove o telemóvel no servidor (precisa do token de sessão)
  const pushToken = await getSavedPushToken();
  if (pushToken) {
    try {
      await unregisterPushToken(pushToken);
    } catch {
      // Sem ligação: o servidor apaga o token sozinho quando ele deixar de funcionar
    }
    await clearSavedPushToken();
  }

  await AsyncStorage.multiRemove(["access_token", "refresh_token"]);
};