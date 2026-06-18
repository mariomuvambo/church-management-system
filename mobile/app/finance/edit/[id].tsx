import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";

import {
  getExpense,
  updateExpense,
  deleteExpense,
} from "../../../services/expenses";



export default function EditExpenseScreen() {

  const { id } = useLocalSearchParams();

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [supplier, setSupplier] = useState("");
  const [invoice, setInvoice] = useState("");

  useEffect(() => {
    loadExpense();
  }, []);

  const loadExpense = async () => {
    const data = await getExpense(Number(id));

    setDescription(data.description);
    setAmount(String(data.amount));
    setSupplier(data.supplier || "");
    setInvoice(data.invoice_number || "");
  };

  const handleUpdate = async () => {
    try {
      await updateExpense(Number(id), {
        description,
        amount: Number(amount),
        supplier,
        invoice_number: invoice,
        });

      Alert.alert("Sucesso", "Despesa atualizada");
      router.back();

    } catch (error: any) {

  console.log(
    "STATUS:",
    error.response?.status
  );

  console.log(
    "DATA:",
    error.response?.data
  );

  Alert.alert(
    "Erro",
    JSON.stringify(
      error.response?.data
    )
  );
}
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Editar Despesa</Text>

      <TextInput
        value={description}
        onChangeText={setDescription}
        style={styles.input}
        placeholder="Descrição"
      />

      <TextInput
        value={amount}
        onChangeText={setAmount}
        style={styles.input}
        keyboardType="numeric"
        placeholder="Valor"
      />

      <TextInput
        value={supplier}
        onChangeText={setSupplier}
        style={styles.input}
        placeholder="Fornecedor"
      />

      <TextInput
        value={invoice}
        onChangeText={setInvoice}
        style={styles.input}
        placeholder="Factura"
      />

      <TouchableOpacity style={styles.btn} onPress={handleUpdate}>
        <Text style={{ color: "#fff" }}>Guardar Alterações</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
  },

  btn: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
});