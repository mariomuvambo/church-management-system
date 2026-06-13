import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";

import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";

import {
  getMember,
  deleteMember,
  getMemberSacraments,
} from "../../services/members";

export default function MemberDetails() {

  const { id } = useLocalSearchParams();

  const [member, setMember] = useState<any>(null);
  const [sacraments, setSacraments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const memberData = await getMember(Number(id));
      const sacramentData = await getMemberSacraments(Number(id));

      setMember(memberData);
      setSacraments(sacramentData);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Eliminar membro",
      "Tens a certeza?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await deleteMember(Number(id));
            router.replace("/(tabs)");
          },
        },
      ]
    );
  };

  if (loading || !member) {
    return <ActivityIndicator size="large" />;
  }

  return (
    <ScrollView style={{ flex: 1, padding: 20 }}>

      {/* CARD MEMBRO */}
      <View style={{
        padding: 15,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        marginBottom: 20,
      }}>

        <Text style={{ fontSize: 22, fontWeight: "bold" }}>
          {member.first_name} {member.last_name}
        </Text>

        <Text>Código: {member.member_code}</Text>
        <Text>Telefone: {member.phone}</Text>
        <Text>Email: {member.email}</Text>

      </View>

      {/* AÇÕES */}
      <View style={{ flexDirection: "row", gap: 10 }}>

        <TouchableOpacity
          style={{
            backgroundColor: "#007bff",
            padding: 10,
            borderRadius: 8,
            flex: 1,
          }}
        >
          <Text style={{ color: "#fff", textAlign: "center" }}>
            Editar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleDelete}
          style={{
            backgroundColor: "#dc3545",
            padding: 10,
            borderRadius: 8,
            flex: 1,
          }}
        >
          <Text style={{ color: "#fff", textAlign: "center" }}>
            Eliminar
          </Text>
        </TouchableOpacity>

      </View>

      {/* SACRAMENTOS */}
      <Text style={{ marginTop: 20, fontWeight: "bold" }}>
        Sacramentos
      </Text>

      {sacraments.map((s, i) => (
        <View key={i} style={{
          marginTop: 10,
          padding: 10,
          borderWidth: 1,
          borderColor: "#eee",
          borderRadius: 8,
        }}>
          <Text>{s.sacrament_type}</Text>
          <Text>{s.date}</Text>
        </View>
      ))}

    </ScrollView>
  );
}