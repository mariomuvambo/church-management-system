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
import AppHeader from "../../components/AppHeader";
import { SafeAreaView } from "react-native-safe-area-context";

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

    <SafeAreaView
      style={styles.container}
    >

      <AppHeader
        title="Grupos"
        subtitle="Comunidades Paroquiais"
        icon="people-circle"
      />

      {stats && (

        <View style={styles.dashboardCard}>

          <Text style={styles.dashboardTitle}>
            Resumo dos Grupos
          </Text>

          <View style={styles.dashboardRow}>
            <Text style={styles.label}>
              Grupos
            </Text>

            <Text style={styles.value}>
              {stats.groups}
            </Text>
          </View>

          <View style={styles.dashboardRow}>
            <Text style={styles.label}>
              Participações
            </Text>

            <Text style={styles.value}>
              {stats.memberships}
            </Text>
          </View>

          <View style={styles.dashboardRow}>
            <Text style={styles.label}>
              Líderes
            </Text>

            <Text style={styles.value}>
              {stats.leaders}
            </Text>
          </View>

        </View>

      )}

      <FlatList

        data={groups}

        keyExtractor={(item: any) => item.id.toString()}

        showsVerticalScrollIndicator={false}

        contentContainerStyle={{
          paddingBottom: 30
        }}

        renderItem={({ item }: any) => (

          <TouchableOpacity

            style={styles.groupCard}

            onPress={() =>
              router.push(`/groups/${item.id}`)
            }

          >

            <View style={styles.groupRow}>

              <View style={{ flex: 1 }}>

                <Text style={styles.groupName}>
                  {item.name}
                </Text>

                <Text style={styles.memberText}>
                  👥 {item.member_count} membros
                </Text>

                <Text
                  style={[
                    styles.status,
                    {
                      color: item.active
                        ?
                        "#16a34a"
                        :
                        "#dc2626"
                    }
                  ]}
                >

                  {item.active
                    ?
                    "🟢 Activo"
                    :
                    "🔴 Inactivo"}

                </Text>

              </View>

              <Text style={styles.arrow}>
                ›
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

    backgroundColor: "#f4f7fb",

    paddingHorizontal: 20,

  },

  center: {

    flex: 1,

    justifyContent: "center",

    alignItems: "center",

    backgroundColor: "#f4f7fb",

  },

  dashboardCard: {

    backgroundColor: "#fff",

    padding: 18,

    borderRadius: 18,

    marginBottom: 20,

    elevation: 4,

    shadowColor: "#000",

    shadowOpacity: 0.08,

    shadowRadius: 8,

  },

  dashboardTitle: {

    fontSize: 18,

    fontWeight: "bold",

    marginBottom: 15,

    color: "#1e293b",

  },

  dashboardRow: {

    flexDirection: "row",

    justifyContent: "space-between",

    marginBottom: 10,

  },

  label: {

    fontSize: 15,

    color: "#64748b",

  },

  value: {

    fontWeight: "bold",

    fontSize: 16,

    color: "#2563eb",

  },

  groupCard: {

    backgroundColor: "#fff",

    padding: 18,

    borderRadius: 18,

    marginBottom: 15,

    elevation: 3,

    shadowColor: "#000",

    shadowOpacity: 0.08,

    shadowRadius: 8,

  },

  groupRow: {

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

  },

  groupName: {

    fontSize: 17,

    fontWeight: "bold",

    color: "#1e293b",

  },

  memberText: {

    marginTop: 10,

    fontSize: 15,

    color: "#64748b",

  },

  status: {

    marginTop: 12,

    fontWeight: "600",

  },

  arrow: {

    fontSize: 30,

    color: "#94a3b8",

  }

});