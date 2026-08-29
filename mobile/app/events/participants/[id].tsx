import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  FlatList,
  TextInput,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  useLocalSearchParams,
  router,
} from "expo-router";

import {
  getMembers,
  searchMembers,
} from "../../../services/members";

import {
  createEventParticipant,
  getEventParticipants,
} from "../../../services/eventParticipants";


type Member = {
  id: number;
  first_name: string;
  last_name: string;
  member_code: string;
  phone: string;
};

export default function AddEventParticipant() {

  const { id } =
    useLocalSearchParams();

  const [members, setMembers] =
    useState<Member[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [search, setSearch] = useState("");

  const [registeredMemberIds, setRegisteredMemberIds] =
  useState<number[]>([]);

  useEffect(() => {
  loadData();
}, []);

  const loadData = async () => {
  try {
    setLoading(true);

    const [
      membersData,
      participantsData,
    ] = await Promise.all([
      getMembers(),
      getEventParticipants(Number(id)),
    ]);

    setMembers(membersData);

    setRegisteredMemberIds(
      participantsData.map(
        (participant: any) =>
          participant.member
      )
    );

  } catch (error) {
    console.log(error);

    Alert.alert(
      "Erro",
      "Não foi possível carregar os dados."
    );

  } finally {
    setLoading(false);
  }
};

const handleSearch = async (
  text: string
) => {
  setSearch(text);

  try {
    if (!text.trim()) {
      const data = await getMembers();
      setMembers(data);
      return;
    }

    const data = await searchMembers(text);
    setMembers(data);

  } catch (error) {
    console.log(error);
  }
}; 

  const addParticipant =
    async (memberId: number) => {

      try {

        setSaving(true);

        await createEventParticipant({

          event: Number(id),

          member: memberId,

          attended: false,

          notes: "",

        });

        Alert.alert(
          "Sucesso",
          "Participante adicionado ao evento."
        );

        router.back();

      } catch (error) {

        console.log(error);

        Alert.alert(
          "Erro",
          "Não foi possível adicionar o participante."
        );

      } finally {

        setSaving(false);

      }

    };

  if (loading) {

    return (
      <View style={styles.loading}>

        <ActivityIndicator
          size="large"
        />

        <Text style={styles.loadingText}>
          Carregando membros...
        </Text>

      </View>
    );

  }

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        Adicionar participante
      </Text>

      <Text style={styles.subtitle}>
        Selecione um membro para participar deste evento.
      </Text>

      <TextInput
  value={search}
  onChangeText={handleSearch}
  placeholder="Pesquisar membro..."
  style={styles.searchInput}
/>

      <FlatList

        data={members.filter(
            (member) =>
                !registeredMemberIds.includes(member.id)
            )}

        keyExtractor={(item) =>
          item.id.toString()
        }

        renderItem={({ item }) => (

          <TouchableOpacity
            style={styles.memberCard}
            disabled={saving}
            onPress={() =>
              addParticipant(item.id)
            }
          >

            <View>

              <Text style={styles.memberName}>
                {item.first_name} {item.last_name}
              </Text>

              <Text style={styles.memberInfo}>
                Código: {item.member_code}
              </Text>

              <Text style={styles.memberInfo}>
                Telefone: {item.phone}
              </Text>

            </View>

            <Text style={styles.addIcon}>
              +
            </Text>

          </TouchableOpacity>

        )}

        ListEmptyComponent={

          <Text style={styles.empty}>
            Nenhum membro encontrado.
          </Text>

        }

      />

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

  loadingText: {
    marginTop: 10,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 15,
    color: "#6b7280",
    marginBottom: 20,
  },

  memberCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    backgroundColor: "#f3f4f6",
  },

  memberName: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 5,
  },

  memberInfo: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 2,
  },

  addIcon: {
    fontSize: 28,
    fontWeight: "700",
  },

  empty: {
    textAlign: "center",
    marginTop: 30,
    color: "#6b7280",
  },
  searchInput: {
  height: 48,
  borderWidth: 1,
  borderColor: "#d1d5db",
  borderRadius: 8,
  paddingHorizontal: 12,
  marginBottom: 15,
  backgroundColor: "#fff",
},

});