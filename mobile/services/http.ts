import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { clearCurrentUserCache } from "../utils/userCache";

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000/api",
  timeout: 10000,
});



api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Pedidos de login em que um 401 significa "senha errada", não "sessão expirada"
const AUTH_ROUTES = ["/auth/login/", "/auth/activate/", "/auth/forgot-password/", "/auth/reset-password/", "/auth/signup/", "/auth/google/"];

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const url: string = error.config?.url ?? "";
    const isAuthRoute = AUTH_ROUTES.some((route) => url.includes(route));

    if (error.response?.status === 401 && !isAuthRoute) {
      await AsyncStorage.multiRemove(["access_token", "refresh_token"]);
      clearCurrentUserCache();
      router.replace("/login");
    }

    return Promise.reject(error);
  }
);

export default api;