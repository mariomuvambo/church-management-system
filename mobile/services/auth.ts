import api from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const login = async (email: string, password: string) => {
  const response = await api.post("/auth/login/", {
    email,
    password,
  });

  const { access, refresh } = response.data;

  // 💾 guardar tokens
  await AsyncStorage.setItem("access_token", access);
  await AsyncStorage.setItem("refresh_token", refresh);

  return response.data;
};

export const logout = async () => {
  await AsyncStorage.removeItem("access_token");
  await AsyncStorage.removeItem("refresh_token");
};