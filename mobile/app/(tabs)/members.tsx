import {
  View,
  Text,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { useEffect, useState } from "react";
import { router } from "expo-router";

import {
  getMembers,
  searchMembers,
} from "../../services/members";

import AppHeader from "../../components/AppHeader";
import { SafeAreaView } from "react-native-safe-area-context";


/**
 * Tipagem simples (melhora MUITO o projeto)
 */
type Member = {
  id: number;
  first_name: string;
  last_name: string;
  member_code: string;
  phone: string;
};

export default function MembersScreen() {

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    fetchMembers();
  }, []);

  /**
   * Buscar todos os membros
   */
  const fetchMembers = async () => {
    try {
      setLoading(true);

      const data = await getMembers();
      setMembers(data);

    } catch (error) {
      console.log("Erro ao carregar membros:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Pesquisa otimizada
   */
  const handleSearch = async (text: string) => {
    setSearch(text);

    try {
      if (!text.trim()) {
        fetchMembers();
        return;
      }

      const data = await searchMembers(text);
      setMembers(data);

    } catch (error) {
      console.log("Erro na pesquisa:", error);
    }
  };

  /**
   * Render de cada item
   */

  const renderItem = ({
    item,
  }: {
    item: Member;
  }) => (

    <TouchableOpacity

      style={styles.card}

      onPress={() =>
        router.push(`/members/${item.id}`)
      }

    >

      <View style={styles.row}>

        <View style={{ flex: 1, justifyContent: "center" }}>

          <Text style={styles.name}>
            {item.first_name} {item.last_name}
          </Text>

          <Text style={styles.codeTitle}>
            Código
          </Text>

          <Text style={styles.code}>
            {item.member_code}
          </Text>

          <View
            style={styles.phoneRow}
          >

            <Text style={styles.phoneIcon}>
              📞
            </Text>

            <Text style={styles.phone}>
              {item.phone}
            </Text>

          </View>

        </View>

        <Text style={styles.arrow}>
          ›
        </Text>

      </View>

    </TouchableOpacity>

  );

  /**
   * Loading state
   */
  if (loading) {

    return (

      <SafeAreaView
        style={styles.loading}
      >

        <ActivityIndicator
          size="large"
          color="#2563eb"
        />

      </SafeAreaView>

    );

  }

  return (
    <SafeAreaView
      style={styles.container}
    >

      <AppHeader
        title="Membros"
        subtitle="Gestão dos fiéis"
        icon="people"
      />

      {/* SEARCH */}
      <TextInput
        placeholder="Pesquisar membro..."
        placeholderTextColor="#94a3b8"
        value={search}
        onChangeText={handleSearch}
        style={styles.search}
      />

      {/* LISTA */}
      <FlatList
        data={members}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 30,
        }}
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

  search: {

    backgroundColor: "#fff",

    borderRadius: 15,

    paddingHorizontal: 18,

    paddingVertical: 14,

    marginBottom: 20,

    fontSize: 16,

    elevation: 2,

  },

  card: {

    backgroundColor: "#fff",

    padding: 18,

    borderRadius: 18,

    marginBottom: 15,

    elevation: 3,

    shadowColor: "#000",

    shadowOpacity: 0.08,

    shadowRadius: 8,

  },

 row:{

flexDirection:"row",

justifyContent:"space-between",

alignItems:"center",

},

  name: {

    fontSize: 17,

    fontWeight: "bold",

    color: "#1e293b",

  },

  codeTitle: {

    marginTop: 10,

    fontSize: 13,

    color: "#94a3b8",

  },

  code: {

    marginTop: 3,

    fontSize: 15,

    color: "#475569",

  },

  phoneRow: {

    flexDirection: "row",

    marginTop: 12,

    alignItems: "center",

  },

  phoneIcon: {

    fontSize: 15,

    marginRight: 8,

  },

  phone: {

    fontSize: 15,

    color: "#64748b",

  },

  arrow: {

    fontSize: 30,

    color: "#94a3b8",

  },

  loading: {

    flex: 1,

    justifyContent: "center",

    alignItems: "center",

    backgroundColor: "#f4f7fb",

  },

});