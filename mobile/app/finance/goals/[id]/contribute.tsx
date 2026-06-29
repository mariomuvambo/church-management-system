import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

import {
  useState,
} from "react";

import {
  useLocalSearchParams,
  router,
} from "expo-router";

import {
  createGoalContribution,
} from "../../../../services/goalContributions";

export default function ContributeScreen() {

  const { id } =
    useLocalSearchParams();

  const [amount, setAmount] =
    useState("");

  const [contributorName, setContributorName] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleSubmit = async () => {

    if (!amount) {

      Alert.alert(
        "Erro",
        "Informe o valor da contribuição"
      );

      return;
    }

    try {

      setLoading(true);

      await createGoalContribution({
        goal: Number(id),
        amount: Number(amount),
        contributor_name:
          contributorName,
      });

      Alert.alert(
        "Sucesso",
        "Contribuição registrada"
      );

      router.back();

    } catch (error) {

      console.log(error);

      Alert.alert(
        "Erro",
        "Não foi possível registrar a contribuição"
      );

    } finally {

      setLoading(false);
    }
  };

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        Nova Contribuição
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Nome do contribuinte"
        value={contributorName}
        onChangeText={setContributorName}
      />

      <TextInput
        style={styles.input}
        placeholder="Valor"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading
            ? "Salvando..."
            : "Registrar Contribuição"}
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

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    backgroundColor: "#fff",
  },

  button: {
    backgroundColor: "#16a34a",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },

});