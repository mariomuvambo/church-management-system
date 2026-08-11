import { View, Alert } from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

import LoginForm from "../components/forms/LoginForm";
import { login } from "../services/auth";

export default function LoginScreen() {
  const handleLogin = async (email: string, password: string) => {
    try {
      const data = await login(email, password);

      // 🔥 guardar tokens
      await AsyncStorage.setItem("access_token", data.access);
      await AsyncStorage.setItem("refresh_token", data.refresh);

      router.replace("/(tabs)");

    } catch (error) {
      Alert.alert("Erro", "Credenciais inválidas");
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <LoginForm onSubmit={handleLogin} />
    </View>
  );
}