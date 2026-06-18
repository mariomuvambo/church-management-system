import { Tabs, router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  useEffect,
  useState,
} from "react";

export default function TabLayout() {

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    const verify = async () => {

      const token =
        await AsyncStorage.getItem(
          "access_token"
        );

      if (!token) {

        router.replace("/login");

      }

      setLoading(false);
    };

    verify();

  }, []);

  if (loading) return null;

  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
        }}
      />

      <Tabs.Screen
        name="members"
        options={{
          title: "Membros",
        }}
      />

      <Tabs.Screen
        name="events"
        options={{
          title: "Eventos",
        }}
      />
      
      <Tabs.Screen
        name="groups"
        options={{
          title: "Grupos",
        }}
      />

      <Tabs.Screen
        name="finance"
        options={{
          title: "Finanças",
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
        }}
      />
    </Tabs>
  );
}