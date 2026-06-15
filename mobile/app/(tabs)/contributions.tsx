import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Button,
} from "react-native";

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
    <View style={styles.container}>

      {stats && (

        <View style={styles.dashboard}>

          <Button
            title="Nova Contribuição"
            onPress={() =>
              router.push(
                "/contributions/create"
              )
            }
          />

          <Text style={styles.title}>
            Resumo Financeiro
          </Text>

          <Text>
            Total Arrecadado:
            {" "}
            {stats.total_contributions}
          </Text>

          <Text>
            Este Mês:
            {" "}
            {stats.this_month}
          </Text>

          <Text>
            Contribuintes:
            {" "}
            {stats.contributors}
          </Text>

          <Text
            style={{
              marginTop: 10,
              fontWeight: "bold",
            }}
          >
            Por Categoria
          </Text>

          {stats.by_category?.map(
            (item: any, index: number) => (
              <Text key={index}>
                {item.category_name}
                {" - "}
                {item.total}
              </Text>
            )
          )}

        </View>

      )}

      <FlatList
        data={contributions}
        keyExtractor={(item: any) =>
          item.id.toString()
        }
        renderItem={({ item }: any) => (

          <TouchableOpacity
            style={styles.card}
             onPress={() =>
              router.push(
                `/contributions/${item.id}`
              )
            }
          >
            

        

            <Text style={styles.name}>
              {item.member_name}
            </Text>

            <Text>
              Categoria:
              {" "}
              {item.category_name}
            </Text>

            <Text>
              Valor:
              {" "}
              {item.amount}
            </Text>

            <Text>
              Data:
              {" "}
              {item.contribution_date}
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

  card: {
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 10,
  },

  name: {
    fontWeight: "bold",
    fontSize: 16,
  },

});