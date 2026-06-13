import api from "./http";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const login = async (email: string, password: string) => {
  const response = await api.post("/auth/login/", {
    email,
    password,
  });

  const { access, refresh } = response.data;

  await AsyncStorage.setItem("access_token", access);
  await AsyncStorage.setItem("refresh_token", refresh);

  return response.data;
};

export const refreshToken = async (
  refresh: string
) => {

  const response = await api.post(
    "/auth/token/refresh/",
    {
      refresh,
    }
  );

  return response.data;
};