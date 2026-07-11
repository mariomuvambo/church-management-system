import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Button,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  useState,
  useEffect,
} from "react";

import { router } from "expo-router";

import {
  getContributions,
} from "../../services/contributions";

import {
  getContributionDashboard,
} from "../../services/contributionDashboard";

import AppHeader from "../../components/AppHeader";
import Ionicons from "@expo/vector-icons/build/Ionicons";

export default function ContributionsScreen() {

  const [loading, setLoading] =
    useState(true);

  const [stats, setStats] =
    useState<any>(null);

  const [contributions, setContributions] =
    useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {

    try {

      const dashboard =
        await getContributionDashboard();

      const data =
        await getContributions();

      setStats(dashboard);
      setContributions(data);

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

    <SafeAreaView
      edges={["top"]}
      style={styles.container}
    >

      <AppHeader
        title="Contribuições"
        subtitle="Ofertas e Dízimos"
        icon="wallet"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          router.push("/contributions/create")
        }
      >

        <Text style={styles.buttonText}>
          Nova Contribuição
        </Text>

      </TouchableOpacity>

      {stats && (

        <View style={styles.dashboardCard}>

          <Text style={styles.dashboardTitle}>
            Resumo Financeiro
          </Text>

          <View style={styles.row}>
            <Text style={styles.label}>
              Total Arrecadado
            </Text>

            <Text style={styles.value}>
              {stats.total_contributions} MT
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>
              Este mês
            </Text>

            <Text style={styles.value}>
              {stats.this_month} MT
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>
              Contribuintes
            </Text>

            <Text style={styles.value}>
              {stats.contributors}
            </Text>
          </View>

          <Text style={styles.categoryTitle}>
            Categorias
          </Text>

          {stats.by_category?.map((item: any, index: number) => (

            <View
              key={index}
              style={styles.row}
            >

              <Text style={styles.label}>
                {item.category_name}
              </Text>

              <Text style={styles.value}>
                {item.total} MT
              </Text>

            </View>

          ))}

        </View>

      )}

      <FlatList

        data={contributions}

        keyExtractor={(item: any) => item.id.toString()}

        showsVerticalScrollIndicator={false}

        contentContainerStyle={{
          paddingBottom: 30
        }}

        renderItem={({ item }: any) => (

          <TouchableOpacity

            style={styles.contributionCard}

            onPress={() =>
              router.push(`/contributions/${item.id}`)
            }

          >

            <View style={styles.cardRow}>

              <View style={{ flex: 1 }}>

                <Text style={styles.memberName}>
                  {item.member_name}
                </Text>

                <Text style={styles.category}>
                  {item.category_name}
                </Text>

                <Text style={styles.amount}>
                  💰 {item.amount} MT
                </Text>

                <Text style={styles.date}>
                  📅 {item.contribution_date}
                </Text>

              </View>

              <Text style={styles.arrow}>
                <Ionicons
                  name="chevron-forward"
                  size={22}
                  color="#94a3b8"
                />
              </Text>

            </View>

          </TouchableOpacity>

        )}
      />

    </SafeAreaView>

  );
}

const styles = StyleSheet.create({

  container: {

    flex: 1,

    paddingHorizontal: 20,

    backgroundColor: "#f4f7fb",

  },

  center: {

    flex: 1,

    justifyContent: "center",

    alignItems: "center",

    backgroundColor: "#f4f7fb",

  },

  button: {

    height: 58,

    borderRadius: 18,

    backgroundColor: "#2563eb",

    justifyContent: "center",

    alignItems: "center",

    marginBottom: 22,

    shadowColor: "#2563eb",

    shadowOpacity: 0.25,

    shadowRadius: 12,

    elevation: 6,

  },

  buttonText: {

    color: "#fff",

    fontWeight: "bold",

    fontSize: 16,

  },

  dashboardCard: {

    backgroundColor: "#fff",

    padding: 22,

    borderRadius: 22,

    marginBottom: 25,

    elevation: 4,

    shadowColor: "#000",

    shadowOpacity: 0.08,

    shadowRadius: 10,

  },

  dashboardTitle: {

    fontSize: 18,

    fontWeight: "bold",

    marginBottom: 15,

    color: "#1e293b",

  },

  row: {

    flexDirection: "row",

    justifyContent: "space-between",

    marginBottom: 10,

  },

  label: {

    fontSize: 15,

    color: "#64748b",

  },

  value: {

    fontSize: 15,

    fontWeight: "bold",

    color: "#2563eb",

  },

  categoryTitle: {

    marginTop: 15,

    marginBottom: 10,

    fontWeight: "bold",

    fontSize: 16,

    color: "#1e293b",

  },

  contributionCard: {

    backgroundColor: "#fff",

    padding: 20,

    borderRadius: 20,

    marginBottom: 16,

    elevation: 3,

    shadowColor: "#000",

    shadowOpacity: 0.08,

    shadowRadius: 10,

  },

  cardRow: {

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

  },

  memberName: {

    fontSize: 17,

    fontWeight: "bold",

    color: "#1e293b",

  },

  category: {

    marginTop: 8,

    fontSize: 15,

    color: "#64748b",

  },

  amount: {

    marginTop: 12,

    fontSize: 15,

    fontWeight: "600",

    color: "#16a34a",

  },

  date: {

    marginTop: 6,

    fontSize: 14,

    color: "#94a3b8",

  },

  arrow: {

    fontSize: 30,

    color: "#94a3b8",

  }

});