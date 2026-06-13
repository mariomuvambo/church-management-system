import {
  View,
  Text,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";

import { useEffect, useState } from "react";
import { router } from "expo-router";

import {
  getMembers,
  searchMembers,
} from "../../services/members";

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
  const renderItem = ({ item }: { item: Member }) => (
    <TouchableOpacity
      onPress={() =>
        router.push(`/members/${item.id}`)
      }
      style={{
        padding: 15,
        borderWidth: 1,
        borderColor: "#ddd",
        marginBottom: 10,
        borderRadius: 10,
        backgroundColor: "#fff",
      }}
    >
      <Text style={{ fontWeight: "bold", fontSize: 16 }}>
        {item.first_name} {item.last_name}
      </Text>

      <Text style={{ color: "#555", marginTop: 4 }}>
        Código: {item.member_code}
      </Text>

      <Text style={{ color: "#555" }}>
        {item.phone}
      </Text>
    </TouchableOpacity>
  );

  /**
   * Loading state
   */
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 15 }}>

      {/* SEARCH */}
      <TextInput
        placeholder="Pesquisar membro..."
        value={search}
        onChangeText={handleSearch}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          marginBottom: 15,
          borderRadius: 8,
        }}
      />

      {/* LISTA */}
      <FlatList
        data={members}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />

    </View>
  );
}