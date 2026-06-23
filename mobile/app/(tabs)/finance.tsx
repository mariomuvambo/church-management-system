import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  useState,
  useEffect,
} from "react";

import { router } from "expo-router";

import {
  getExpenses,
} from "../../services/expenses";

import {
  getFinanceDashboard,
} from "../../services/financeDashboard";

export default function FinanceScreen() {

  const [loading, setLoading] =
    useState(true);

  const [stats, setStats] =
    useState<any>(null);

  const [expenses, setExpenses] =
    useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {

    try {

      const dashboard =
        await getFinanceDashboard();

      const data =
        await getExpenses();

      setStats(dashboard);
      setExpenses(data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }
  };

  if (loading) {

    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {stats && (
        <View style={styles.dashboard}>

            <Text style={styles.title}>
            Resumo Financeiro
            </Text>

            <View style={styles.card}>
            <Text>💰 Receita</Text>
            <Text>{stats.income} MT</Text>
            </View>

            <View style={styles.card}>
            <Text>💸 Despesas</Text>
            <Text>{stats.expenses} MT</Text>
            </View>

            <View
            style={[
                styles.card,
                { backgroundColor: "#d1fae5" },
            ]}
            >
            <Text>📊 Saldo</Text>
            <Text>{stats.balance} MT</Text>
            </View>

            

        </View>
    )}
    

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          router.push(
            "/finance/create"
          )
        }
      >
        <Text style={styles.buttonText}>
          Nova Despesa
        </Text>
      </TouchableOpacity>

      <FlatList
        data={expenses}
        keyExtractor={(item: any) =>
          item.id.toString()
        }
        renderItem={({ item }: any) => (

          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push(
                `/finance/${item.id}`
              )
            }
          >

            <Text style={styles.name}>
              {item.description}
            </Text>

            <Text>
              Categoria:
              {" "}
              {item.category_name}
            </Text>

            <Text>
              Valor:
              {" "}
              {item.amount} MT
            </Text>

            <Text>
              Data:
              {" "}
              {item.expense_date}
            </Text>

          </TouchableOpacity>

        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 15,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  dashboard: {
    padding: 15,
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    marginBottom: 15,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },

  button: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  card: {
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 10,
  },

  name: {
    fontSize: 16,
    fontWeight: "bold",
  },

});