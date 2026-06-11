import { Tabs, router } from "expo-router";
import { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function TabLayout() {
  useEffect(() => {
    const check = async () => {
      const token = await AsyncStorage.getItem("access_token");

      if (!token) {
        router.replace("/login");
      }
    };

    check();
  }, []);

  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Dashboard" }} />
      <Tabs.Screen name="members" />
      <Tabs.Screen name="events" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}