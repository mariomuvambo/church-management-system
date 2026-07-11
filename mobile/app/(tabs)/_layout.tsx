import { Tabs, router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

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
        return;

      }

      setLoading(false);

    };

    verify();

  }, []);

  if (loading) return null;

  return (

    <Tabs

      screenOptions={{

        headerShown: false,

        tabBarActiveTintColor: "#2563eb",

        tabBarInactiveTintColor: "#94a3b8",

        tabBarShowLabel: true,

        tabBarStyle: {

          height: 70,

          paddingTop: 8,

          paddingBottom: 8,

          borderTopWidth: 0,

          backgroundColor: "#ffffff",

          elevation: 15,

          shadowColor: "#000",

          shadowOpacity: 0.08,

          shadowRadius: 10,

        },

        tabBarLabelStyle: {

          fontSize: 12,

          fontWeight: "600",

        },

      }}

    >

      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="grid"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="members"
        options={{
          title: "Membros",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="people"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="events"
        options={{
          title: "Eventos",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="calendar"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="groups"
        options={{
          title: "Grupos",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="people-circle"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="finance"
        options={{
          title: "Finanças",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="wallet"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person"
              color={color}
              size={size}
            />
          ),
        }}
      />

    </Tabs>

  );

}