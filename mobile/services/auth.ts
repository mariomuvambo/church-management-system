import api from "./http";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const login = async (email: string, password: string) => {
  const response = await api.post("/auth/login/", { email, password });
  const { access, refresh } = response.data;

  await AsyncStorage.multiSet([
    ["access_token", access],
    ["refresh_token", refresh],
  ]);

  return response.data;
};

export const refreshToken = async (refresh: string) => {
  const response = await api.post("/auth/token/refresh/", { refresh });
  return response.data;
};

export const forgotPassword = async (email: string) => {
  const response = await api.post("/auth/forgot-password/", { email });
  return response.data;
};

export const resetPassword = async (token: string, new_password: string) => {
  const response = await api.post("/auth/reset-password/", { token, new_password });
  return response.data;
};
