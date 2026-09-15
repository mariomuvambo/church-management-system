import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  deleteGroupMember,
  getGroupMembers,
  updateGroupMember,
} from "../../services/groupMembers";

import {
  useEffect,
  useState,
} from "react";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  getGroup,
} from "../../services/groups";


type GroupMember = {
  id: number;
  group: number;
  member: number;
  member_name: string;
  group_name: string;
  joined_at: string;
  leadership: boolean;
};

export default function GroupDetailScreen() {
  const { id } =
    useLocalSearchParams();

  const groupId =
    Number(id);

  const [group, setGroup] =
    useState<any>(null);

  const [members, setMembers] =
    useState<GroupMember[]>([]);


  const handleToggleLeadership = async (
    item: GroupMember
  ) => {
    try {
      await updateGroupMember(
        item.id,
        {
          leadership: !item.leadership,
        }
      );

      setMembers((current) =>
        current.map((member) =>
          member.id === item.id
            ? {
              ...member,
              leadership:
                !member.leadership,
            }
            : member
        )
      );
    } catch (error) {
      console.log(
        "Erro ao actualizar liderança:",
        error
      );

      Alert.alert(
        "Erro",
        "Não foi possível actualizar a liderança."
      );
    }
  };

  const handleRemoveMember = (
    item: GroupMember
  ) => {
    Alert.alert(
      "Remover membro",
      `Deseja remover ${item.member_name} deste grupo?`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteGroupMember(
                item.id
              );

              setMembers((current) =>
                current.filter(
                  (member) =>
                    member.id !== item.id
                )
              );

              Alert.alert(
                "Sucesso",
                "Membro removido do grupo."
              );
            } catch (error) {
              console.log(
                "Erro ao remover membro:",
                error
              );

              Alert.alert(
                "Erro",
                "Não foi possível remover o membro."
              );
            }
          },
        },
      ]
    );
  };

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [
        groupData,
        membersData,
      ] = await Promise.all([
        getGroup(groupId),
        getGroupMembers(groupId),
      ]);

      setGroup(groupData);
      setMembers(membersData);
    } catch (error) {
      console.log(
        "Erro ao carregar grupo:",
        error
      );

      Alert.alert(
        "Erro",
        "Não foi possível carregar os dados do grupo."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
        />
      </View>
    );
  }

  if (!group) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>
          Grupo não encontrado
        </Text>

        <TouchableOpacity
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>
            Voltar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={
        styles.container
      }
    >
      <Text style={styles.title}>
        {group.name}
      </Text>

      <Text style={styles.description}>
        {group.description ||
          "Sem descrição."}
      </Text>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          👥 {members.length} membros
        </Text>

        <Text style={styles.infoText}>
          {group.active
            ? "🟢 Activo"
            : "🔴 Inactivo"}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() =>
          router.push(
            `/groups/edit/${group.id}`
          )
        }
      >
        <Text style={styles.buttonText}>
          ✏️ Editar grupo
        </Text>
      </TouchableOpacity>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Membros
          </Text>

          <TouchableOpacity
            onPress={() =>
              router.push(
                `/groups/members/${group.id}`
              )
            }
          >
            <Text style={styles.addText}>
              + Adicionar
            </Text>
          </TouchableOpacity>
        </View>

        {members.length === 0 ? (
          <View style={styles.emptyMembers}>
            <Text style={styles.emptyMembersText}>
              Este grupo ainda não possui
              membros.
            </Text>

            <TouchableOpacity
              onPress={() =>
                router.push(
                  `/groups/members/${group.id}`
                )
              }
            >
              <Text style={styles.addText}>
                Adicionar primeiro membro
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          members.map((item) => (
            <View
              key={item.id}
              style={styles.memberCard}
            >
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>
                  👤 {item.member_name}
                </Text>

                <Text style={styles.memberDate}>
                  Desde: {item.joined_at}
                </Text>

                <TouchableOpacity
                  onPress={() =>
                    handleToggleLeadership(item)
                  }
                  style={styles.leadershipButton}
                >
                  <Text
                    style={
                      item.leadership
                        ? styles.leadershipActive
                        : styles.leadershipInactive
                    }
                  >
                    {item.leadership
                      ? "⭐ Líder"
                      : "☆ Marcar como líder"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() =>
                    handleRemoveMember(item)
                  }
                  style={styles.removeButton}
                >
                  <Text style={styles.removeText}>
                    🗑️ Remover do grupo
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))

        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },

  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 15,
  },

  backText: {
    color: "#2563eb",
    fontWeight: "600",
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 8,
  },

  description: {
    fontSize: 15,
    color: "#6b7280",
    marginBottom: 20,
  },

  infoBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  infoText: {
    fontSize: 15,
    fontWeight: "600",
  },

  editButton: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 28,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },

  section: {
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },

  addText: {
    color: "#2563eb",
    fontSize: 15,
    fontWeight: "700",
  },

  emptyMembers: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
  },

  emptyMembersText: {
    color: "#6b7280",
    marginBottom: 10,
    textAlign: "center",
  },

  memberCard: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  memberInfo: {
    flex: 1,
  },

  memberName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
  },

  memberDate: {
    fontSize: 12,
    color: "#6b7280",
  },

  leaderBadge: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  leaderText: {
    fontSize: 12,
    fontWeight: "700",
  },
  leadershipButton: {
    marginTop: 10,
  },

  leadershipActive: {
    color: "#b45309",
    fontSize: 13,
    fontWeight: "700",
  },

  leadershipInactive: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "600",
  },

  removeButton: {
    marginTop: 8,
  },

  removeText: {
    color: "#dc2626",
    fontSize: 13,
    fontWeight: "600",
  },
});