import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  getDashboard,
} from "../../services/dashboard";

import { router } from "expo-router";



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
          backgroundColor:
            dashboard.balance >= 0
              ? "#d4edda"
              : "#f8d7da",
          padding: 15,
          borderRadius: 10,
        }}
      >
        <Text>📈 Saldo</Text>

        <Text>
          {dashboard.balance} MT
        </Text>
      </View>

      <View
  style={{
    marginTop: 20,
    marginBottom: 10,
  }}
>
  <Text
    style={{
      fontSize: 18,
      fontWeight: "bold",
      marginBottom: 10,
    }}
  >
    🎯 Metas Financeiras
  </Text>

  {dashboard?.goals?.length > 0 ? (
    dashboard.goals.map((goal: any) => (
      <TouchableOpacity
        key={goal.id}
        style={{
          backgroundColor: "#fff",
          padding: 15,
          borderRadius: 10,
          marginBottom: 10,
        }}
        onPress={() =>
          router.push(
            `/finance/goals/${goal.id}`
          )
        }
      >
        <Text
          style={{
            fontWeight: "bold",
            fontSize: 16,
          }}
        >
          {goal.title}
        </Text>

        <Text>
          {goal.current_amount} /{" "}
          {goal.target_amount} MT
        </Text>

        {/* Progress bar */}
        <View
          style={{
            height: 10,
            backgroundColor: "#e5e7eb",
            borderRadius: 5,
            marginTop: 8,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${goal.progress}%`,
              backgroundColor: "#16a34a",
            }}
          />
        </View>

        <Text
          style={{
            marginTop: 5,
            fontSize: 12,
            color: "#555",
          }}
        >
          {goal.progress}% concluído
        </Text>
      </TouchableOpacity>
    ))
  ) : (
    <Text style={{ color: "#666" }}>
      Nenhuma meta financeira ativa.
    </Text>
  )}
</View>

      <TouchableOpacity
        style={{
          backgroundColor: "#2563eb",
          padding: 15,
          borderRadius: 10,
          alignItems: "center",
          marginTop: 15,
          marginBottom: 20,
        }}
        onPress={() =>
          router.push("/reports/financial")
        }
      >
        <Text
          style={{
            color: "#fff",
            fontWeight: "bold",
          }}
        >
          Ver Relatório Financeiro
        </Text>
      </TouchableOpacity>



    </ScrollView>
  );
}