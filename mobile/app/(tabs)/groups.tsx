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
  getGroups,
} from "../../services/groups";

import {
  getGroupDashboard,
} from "../../services/groupDashboard";

export default function GroupsScreen() {

  const [loading, setLoading] =
    useState(true);

  const [stats, setStats] =
    useState<any>(null);

  const [groups, setGroups] =
    useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {

    try {

      const dashboard =
        await getGroupDashboard();

      const data =
        await getGroups();

      setStats(dashboard);
      setGroups(data);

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
            Resumo dos Grupos
          </Text>

          <Text>
            Grupos:
            {" "}
            {stats.groups}
          </Text>

          <Text>
            Participações:
            {" "}
            {stats.memberships}
          </Text>

          <Text>
            Líderes:
            {" "}
            {stats.leaders}
          </Text>

        </View>

      )}

      <FlatList
        data={groups}
        keyExtractor={(item: any) =>
          item.id.toString()
        }
        renderItem={({ item }: any) => (

          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push(
                `/groups/${item.id}`
              )
            }
          >

            <Text style={styles.name}>
              {item.name}
            </Text>

            <Text>
              Membros:
              {" "}
              {item.member_count}
            </Text>

            <Text>
              {item.active
                ? "Activo"
                : "Inactivo"}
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
    fontSize: 16,
    fontWeight: "bold",
  },

});