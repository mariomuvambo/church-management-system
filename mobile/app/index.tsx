import { useEffect } from "react";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  View,
  ActivityIndicator,
} from "react-native";

export default function Index() {

  useEffect(() => {

    const checkAuth = async () => {

      const token =
        await AsyncStorage.getItem(
          "access_token"
        );

      if (token) {

        router.replace("/(tabs)");

      } else {

        router.replace("/login");

      }
    };

    checkAuth();

  }, []);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <ActivityIndicator size="large" />
    </View>
  );
}