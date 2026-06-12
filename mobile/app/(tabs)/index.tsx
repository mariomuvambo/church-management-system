import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  getDashboard,
} from "../../services/dashboard";

export default function DashboardScreen() {

  const [dashboard, setDashboard] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {

    try {

      const data =
        await getDashboard();

      setDashboard(data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);
    }
  };

  if (loading) {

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

  return (
    <ScrollView
      style={{
        flex: 1,
        padding: 20,
      }}
    >

      <Text
        style={{
          fontSize: 24,
          fontWeight: "bold",
          marginBottom: 20,
        }}
      >
        Dashboard Paroquial
      </Text>

      <View
        style={{
          backgroundColor: "#fff",
          padding: 15,
          marginBottom: 10,
          borderRadius: 10,
        }}
      >
        <Text>👥 Membros</Text>
        <Text>{dashboard.members}</Text>
      </View>

      <View
        style={{
          backgroundColor: "#fff",
          padding: 15,
          marginBottom: 10,
          borderRadius: 10,
        }}
      >
        <Text>🏠 Famílias</Text>
        <Text>{dashboard.families}</Text>
      </View>

      <View
        style={{
          backgroundColor: "#fff",
          padding: 15,
          marginBottom: 10,
          borderRadius: 10,
        }}
      >
        <Text>⛪ Sacramentos</Text>
        <Text>{dashboard.sacraments}</Text>
      </View>

      <View
        style={{
          backgroundColor: "#fff",
          padding: 15,
          marginBottom: 10,
          borderRadius: 10,
        }}
      >
        <Text>📅 Eventos</Text>
        <Text>{dashboard.events}</Text>
      </View>

      <View
        style={{
          backgroundColor: "#fff",
          padding: 15,
          marginBottom: 10,
          borderRadius: 10,
        }}
      >
        <Text>👨‍👩‍👧‍👦 Grupos</Text>
        <Text>{dashboard.groups}</Text>
      </View>

      <View
        style={{
          backgroundColor: "#fff",
          padding: 15,
          marginBottom: 10,
          borderRadius: 10,
        }}
      >
        <Text>💰 Contribuições</Text>
        <Text>{dashboard.contributions} MT</Text>
      </View>

      <View
        style={{
          backgroundColor: "#fff",
          padding: 15,
          marginBottom: 10,
          borderRadius: 10,
        }}
      >
        <Text>💸 Despesas</Text>
        <Text>{dashboard.expenses} MT</Text>
      </View>

      <View
        style={{
          backgroundColor: "#d4edda",
          padding: 15,
          marginBottom: 10,
          borderRadius: 10,
        }}
      >
        <Text>📈 Saldo</Text>
        <Text>{dashboard.balance} MT</Text>
      </View>

    </ScrollView>
  );
}