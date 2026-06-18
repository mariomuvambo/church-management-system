import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { useEffect, useState } from "react";
import { router } from "expo-router";

import { Picker } from "@react-native-picker/picker";

import { createExpense } from "../../services/finance";
import { getExpenseCategories } from "@/services/expenseCategories";

export default function CreateExpenseScreen() {
  const [categories, setCategories] = useState<any[]>([]);
  const [category, setCategory] = useState("");

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [supplier, setSupplier] = useState("");
  const [invoice, setInvoice] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getExpenseCategories();
      setCategories(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSave = async () => {
    if (!category || !description || !amount) {
      Alert.alert("Erro", "Preencha todos os campos obrigatórios");
      return;
    }

    try {
      setLoading(true);

      await createExpense({
        category: Number(category),
        description,
        amount: Number(amount),
        supplier,
        invoice_number: invoice,
        expense_date: new Date().toISOString().split("T")[0],
      });

      Alert.alert("Sucesso", "Despesa registada com sucesso");

      router.back();
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Falha ao guardar despesa");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nova Despesa</Text>

      {/* CATEGORY PICKER */}
      <Picker
        selectedValue={category}
        onValueChange={setCategory}
      >
        <Picker.Item label="Selecione categoria" value="" />

        {categories.map((item: any) => (
          <Picker.Item
            key={item.id}
            label={item.name}
            value={item.id}
          />
        ))}
      </Picker>

      {/* FORM INPUTS */}
      <TextInput
        placeholder="Descrição"
        value={description}
        onChangeText={setDescription}
        style={styles.input}
      />

      <TextInput
        placeholder="Valor"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        style={styles.input}
      />

      <TextInput
        placeholder="Fornecedor"
        value={supplier}
        onChangeText={setSupplier}
        style={styles.input}
      />

      <TextInput
        placeholder="Número da Factura"
        value={invoice}
        onChangeText={setInvoice}
        style={styles.input}
      />

      {/* BUTTON */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Guardar</Text>
        )}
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
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },

  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});