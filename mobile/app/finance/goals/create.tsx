import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch,
} from "react-native";

import { useState } from "react";

import { router } from "expo-router";

import {
  createGoal,
} from "../../../services/goals";

export default function CreateGoalScreen() {

  const [title, setTitle] =
    useState("");

  const [targetAmount, setTargetAmount] =
    useState("");

  const [active, setActive] =
    useState(true);

  const saveGoal = async () => {

    if (!title.trim()) {

      Alert.alert(
        "Erro",
        "Informe o título da meta."
      );

      return;
    }

    if (
      !targetAmount ||
      Number(targetAmount) <= 0
    ) {

      Alert.alert(
        "Erro",
        "Informe um valor válido."
      );

      return;
    }

    try {

      await createGoal({

        title,

        target_amount:
          Number(targetAmount),

        current_amount: 0,

        active,

      });

      Alert.alert(
        "Sucesso",
        "Meta criada com sucesso!"
      );

      router.back();

    } catch (error) {

      console.log(error);

      Alert.alert(
        "Erro",
        "Não foi possível criar a meta."
      );

    }

  };

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        Nova Meta Financeira
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Título"
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        style={styles.input}
        placeholder="Valor da Meta"
        keyboardType="numeric"
        value={targetAmount}
        onChangeText={setTargetAmount}
      />

      <View style={styles.switchRow}>

        <Text style={styles.label}>
          Meta ativa
        </Text>

        <Switch
          value={active}
          onValueChange={setActive}
        />

      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={saveGoal}
      >

        <Text style={styles.buttonText}>
          Criar Meta
        </Text>

      </TouchableOpacity>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8fafc",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 25,
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },

  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  label: {
    fontSize: 16,
  },

  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

});