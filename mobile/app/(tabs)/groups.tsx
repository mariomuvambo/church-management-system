import {
  useEffect,
  useState,
} from "react";

import {
  Text,
  TouchableOpacity,
} from "react-native";

import {
  router,
} from "expo-router";

import CrudScreen from "../../components/common/CrudScreen";
import DashboardGrid from "../../components/common/DashboardGrid";

import DashboardCard from "../../components/cards/DashboardCard";
import GroupCard from "../../components/cards/GroupCard";

import {
  getGroups,
} from "../../services/groups";

import {
  getGroupDashboard,
} from "../../services/groupDashboard";

export default function GroupsScreen() {

  const [groups, setGroups] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {

    try {

      setLoading(true);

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

  return (
  <CrudScreen
    loading={loading}
    title="Grupos"
    subtitle="Comunidades Paroquiais"
    icon="people-circle"
    data={groups}
    emptyTitle="Nenhum grupo encontrado"
    emptySubtitle="Ainda não existem grupos cadastrados."
    renderItem={({ item }) => (
      <GroupCard
        group={item}
      />
    )}
    headerComponent={
      <>
        <TouchableOpacity
          onPress={() =>
            router.push("/groups/create")
          }
          style={{
            backgroundColor: "#2563eb",
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 10,
            marginBottom: 16,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "#ffffff",
              fontSize: 16,
              fontWeight: "700",
            }}
          >
            + Novo grupo
          </Text>
        </TouchableOpacity>

        {stats && (
          <DashboardGrid>
            <DashboardCard
              title="Grupos"
              value={stats.groups}
              icon="people-circle"
            />

            <DashboardCard
              title="Participações"
              value={stats.memberships}
              icon="people"
            />

            <DashboardCard
              title="Líderes"
              value={stats.leaders}
              icon="person"
            />
          </DashboardGrid>
        )}
      </>
    }
  />
);

}