import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import {
  useState,
  useEffect,
} from "react";

import {
  useLocalSearchParams,
} from "expo-router";

import {
  getContribution,
} from "../../services/contributions";


export default function ContributionDetailScreen() {

  const { id } =
    useLocalSearchParams();

  const [loading, setLoading] =
    useState(true);

  const [contribution, setContribution] =
    useState<any>(null);

  useEffect(() => {

    loadContribution();

  }, []);

  const loadContribution =
    async () => {

      try {

        const data =
          await getContribution(
            id as string
          );

        setContribution(data);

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

  if (!contribution) {

    return (
      <View style={styles.center}>
        <Text>
          Contribuição não encontrada
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        Detalhes da Contribuição
      </Text>

      <Text>
        Membro:
        {" "}
        {contribution.member_name}
      </Text>

      <Text>
        Categoria:
        {" "}
        {contribution.category_name}
      </Text>

      <Text>
        Valor:
        {" "}
        {contribution.amount}
      </Text>

      <Text>
        Método:
        {" "}
        {contribution.payment_method}
      </Text>

      <Text>
        Data:
        {" "}
        {contribution.contribution_date}
      </Text>

      <Text>
        Recibo:
        {" "}
        {contribution.receipt_number}
      </Text>

      <Text>
        Observações:
      </Text>

      <Text style={styles.notes}>
        {contribution.notes || "Sem observações"}
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },

  notes: {
    marginTop: 5,
    color: "#555",
  },

});