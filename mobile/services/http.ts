import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";

const api = axios.create({
  baseURL: "http://192.168.18.39:8000/api",
  timeout: 10000,
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(
      "access_token"
    );

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,

  async (error) => {

    if (error.response?.status === 401) {

      await AsyncStorage.multiRemove([
        "access_token",
        "refresh_token",
      ]);

      router.replace("/login");
    }

    return Promise.reject(error);
  }
);

export default api;