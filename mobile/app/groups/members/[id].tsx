import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  getMembers,
} from "../../../services/members";

import {
  createGroupMember,
  getGroupMembers,
} from "../../../services/groupMembers";

type Member = {
  id: number;
  first_name: string;
  last_name: string;
  member_code: string;
  phone: string;
};

type GroupMember = {
  id: number;
  member: number;
};

export default function AddGroupMemberScreen() {
  const { id } =
    useLocalSearchParams();

  const groupId =
    Number(id);

  const [members, setMembers] =
    useState<Member[]>([]);

  const [groupMembers, setGroupMembers] =
    useState<GroupMember[]>([]);

  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [addingId, setAddingId] =
    useState<number | null>(null);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [
        membersData,
        groupMembersData,
      ] = await Promise.all([
        getMembers(),
        getGroupMembers(groupId),
      ]);

      setMembers(membersData);
      setGroupMembers(
        groupMembersData
      );
    } catch (error) {
      console.log(
        "Erro ao carregar membros:",
        error
      );

      Alert.alert(
        "Erro",
        "Não foi possível carregar os membros."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (
    memberId: number
  ) => {
    try {
      setAddingId(memberId);

      await createGroupMember({
        group: groupId,
        member: memberId,
        leadership: false,
      });

      Alert.alert(
        "Sucesso",
        "Membro adicionado ao grupo."
      );

      setGroupMembers(
        (current) => [
          ...current,
          {
            id: Date.now(),
            member: memberId,
          },
        ]
      );
    } catch (error: any) {
      console.log(
        "Erro ao adicionar membro:",
        error
      );

      const message =
        error?.response?.data?.non_field_errors?.[0] ||
        "Não foi possível adicionar o membro.";

      Alert.alert(
        "Erro",
        message
      );
    } finally {
      setAddingId(null);
    }
  };

  const isAlreadyMember = (
    memberId: number
  ) => {
    return groupMembers.some(
      (item) =>
        item.member === memberId
    );
  };

  const filteredMembers =
    members.filter((member) => {
      const fullName =
        `${member.first_name} ${member.last_name}`
          .toLowerCase();

      const query =
        search
          .trim()
          .toLowerCase();

      return (
        fullName.includes(query) ||
        member.member_code
          ?.toLowerCase()
          .includes(query) ||
        member.phone
          ?.toLowerCase()
          .includes(query)
      );
    });

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Adicionar membro
      </Text>

      <Text style={styles.subtitle}>
        Seleccione um membro para
        adicionar ao grupo.
      </Text>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Pesquisar membro..."
        style={styles.searchInput}
      />

      <FlatList
        data={filteredMembers}
        keyExtractor={(item) =>
          String(item.id)
        }
        contentContainerStyle={
          styles.list
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              Nenhum membro encontrado.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const alreadyMember =
            isAlreadyMember(item.id);

          const adding =
            addingId === item.id;

          return (
            <View style={styles.memberCard}>
              <View
                style={styles.memberInfo}
              >
                <Text
                  style={styles.memberName}
                >
                  {item.first_name}{" "}
                  {item.last_name}
                </Text>

                <Text
                  style={styles.memberCode}
                >
                  Código:{" "}
                  {item.member_code}
                </Text>

                {item.phone ? (
                  <Text
                    style={styles.phone}
                  >
                    Telefone: {item.phone}
                  </Text>
                ) : null}
              </View>

              {alreadyMember ? (
                <View
                  style={
                    styles.alreadyBadge
                  }
                >
                  <Text
                    style={
                      styles.alreadyText
                    }
                  >
                    Já pertence
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.addButton,
                    adding &&
                      styles.buttonDisabled,
                  ]}
                  onPress={() =>
                    handleAdd(item.id)
                  }
                  disabled={adding}
                >
                  <Text
                    style={
                      styles.addButtonText
                    }
                  >
                    {adding
                      ? "A adicionar..."
                      : "Adicionar"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
      />

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => router.back()}
      >
        <Text style={styles.cancelText}>
          Voltar
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 15,
    color: "#6b7280",
    marginBottom: 20,
  },

  searchInput: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#ffffff",
    marginBottom: 15,
  },

  list: {
    paddingBottom: 20,
  },

  memberCard: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  memberInfo: {
    flex: 1,
    marginRight: 10,
  },

  memberName: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 5,
  },

  memberCode: {
    fontSize: 13,
    color: "#6b7280",
  },

  phone: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },

  addButton: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },

  addButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 13,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  alreadyBadge: {
    backgroundColor: "#dcfce7",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },

  alreadyText: {
    color: "#166534",
    fontSize: 12,
    fontWeight: "700",
  },

  empty: {
    alignItems: "center",
    paddingVertical: 30,
  },

  emptyText: {
    color: "#6b7280",
  },

  cancelButton: {
    alignItems: "center",
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },

  cancelText: {
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "600",
  },
});