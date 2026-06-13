import {
  View,
  Text,
  ActivityIndicator,
} from "react-native";

import {
  useLocalSearchParams,
} from "expo-router";

import {
  useState,
  useEffect,
} from "react";

import {
  getSacrament,
} from "../../services/sacraments";

export default function SacramentDetailScreen() {

  const { id } =
    useLocalSearchParams();

  const [loading, setLoading] =
    useState(true);

  const [sacrament, setSacrament] =
    useState<any>(null);

  useEffect(() => {

    loadSacrament();

  }, []);

  const loadSacrament =
    async () => {

      try {

        const data =
          await getSacrament(
            Number(id)
          );

        setSacrament(data);

      } catch (error) {

        console.log(error);

      } finally {

        setLoading(false);

      }
    };

  if (loading) {
    return (
      <ActivityIndicator size="large" />
    );
  }

  return (

    <View
        style={{
            flex: 1,
            padding: 20,
        }}
        >

        <Text
            style={{
            fontWeight: "bold",
            fontSize: 18,
            marginBottom: 20,
            }}
        >
            {sacrament.member_name}
        </Text>

        <Text>
            Tipo:
        </Text>

        <Text>
            {sacrament.sacrament_type}
        </Text>

        <Text>
            Data:
        </Text>

        <Text>
            {sacrament.date}
        </Text>

        <Text>
            Celebrante:
        </Text>

        <Text>
            {sacrament.celebrant}
        </Text>

        <Text>
            Livro:
        </Text>

        <Text>
            {sacrament.book || "-"}
        </Text>

        <Text>
            Página:
        </Text>

        <Text>
            {sacrament.page || "-"}
        </Text>

        <Text>
            Número:
        </Text>

        <Text>
            {sacrament.number || "-"}
        </Text>

        <Text>
            Observações:
        </Text>

        <Text>
            {sacrament.observations || "-"}
        </Text>

    </View>

  );
}