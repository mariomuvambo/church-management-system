import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";

import {
  useState,
  useEffect,
} from "react";

import {
  getSacramentDashboard
} from "../../services/sacramentDashboard";

import { router } from "expo-router";

import {
  getSacraments,
} from "../../services/sacraments";

export default function SacramentsScreen() {

  const [stats, setStats] =
  useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  const [sacraments, setSacraments] =
    useState([]);

  useEffect(() => {
    loadSacraments();
  }, []);

  const loadSacraments =

    async () => {

      try {

        const dashboard =
          await getSacramentDashboard();

        setStats(dashboard);

        const data =
          await getSacraments();

        setSacraments(data);

      } catch (error) {

        console.log(error);

      } finally {

        setLoading(false);

      }
    };

   if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

 return (
  <View style={{
    padding: 15,
    backgroundColor: "#f5f5f5",
  }}
>
      <Text
      style={{
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
      }}
    >
      Dashboard dos Sacramentos
    </Text>
    

    {stats && (
      <View
        style={{
          padding: 15,
          backgroundColor: "#f5f5f5",
        }}
      >
        <Text>
          Total: {stats.total}
        </Text>

        <Text>
          Batismos: {stats.baptisms}
        </Text>

        <Text>
          Comunhões: {stats.communions}
        </Text>

        <Text>
          Crismas: {stats.confirmations}
        </Text>

        <Text>
          Casamentos: {stats.marriages}
        </Text>
      </View>
    )}

    <FlatList
      data={sacraments}
      keyExtractor={(item: any) =>
        item.id.toString()
      }
      renderItem={({ item }: any) => (
        <TouchableOpacity
          onPress={() =>
            router.push(
              `/sacraments/${item.id}`
            )
          }
          style={{
            padding: 15,
            borderBottomWidth: 1,
          }}
        >
          <Text>
            {item.member_name}
          </Text>

          <Text>
            {item.sacrament_type}
          </Text>

          <Text>
            {item.date}
          </Text>
        </TouchableOpacity>
      )}
    />

  </View>
);
}