import api from "./http";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { clearCurrentUserCache } from "../utils/userCache";

type Tokens = { access: string; refresh: string };

const storeTokens = async ({ access, refresh }: Tokens) => {
  await AsyncStorage.multiSet([
    ["access_token", access],
    ["refresh_token", refresh],
  ]);
  // Garante que o próximo /auth/me/ é pedido de novo para esta conta
  clearCurrentUserCache();
};

export const login = async (email: string, password: string) => {
  const response = await api.post("/auth/login/", { email, password });
  await storeTokens(response.data);
  return response.data;
};

export const refreshToken = async (refresh: string) => {
  const response = await api.post("/auth/refresh/", { refresh });
  return response.data;
};

// Pede um código de recuperação (a resposta é sempre igual)
export const forgotPassword = async (email: string) => {
  const response = await api.post("/auth/forgot-password/", { email });
  return response.data;
};

// Convite: email + código recebido + senha escolhida -> entra na app
export const activateAccount = async (email: string, code: string, password: string) => {
  const response = await api.post("/auth/activate/", { email, code, password });
  await storeTokens(response.data);
  return response.data;
};

// Recuperação: email + código recebido + senha nova -> entra na app
export const resetPassword = async (email: string, code: string, password: string) => {
  const response = await api.post("/auth/reset-password/", { email, code, password });
  await storeTokens(response.data);
  return response.data;
};