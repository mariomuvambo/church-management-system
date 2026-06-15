import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";

import { useEffect, useState } from "react";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";

import { createContribution } from "../../services/contributions";
import { getContributionCategories } from "../../services/contributionCategories";
import { getMembers } from "../../services/members";

export default function CreateContributionScreen() {
  const [memberId, setMemberId] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [notes, setNotes] = useState("");

  const [members, setMembers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [memberData, categoryData] = await Promise.all([
        getMembers(),
        getContributionCategories(),
      ]);

      setMembers(memberData);
      setCategories(categoryData);
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Falha ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!memberId || !categoryId || !amount) {
      Alert.alert("Atenção", "Preencha todos os campos obrigatórios");
      return;
    }

    try {
      await createContribution({
        member: Number(memberId),
        category: Number(categoryId),
        amount: Number(amount),
        payment_method: paymentMethod,
        contribution_date: new Date().toISOString().split("T")[0],
        notes,
      });

      Alert.alert("Sucesso", "Contribuição registada com sucesso");
      router.back();
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Falha ao registar contribuição");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>A carregar...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nova Contribuição</Text>

      {/* MEMBERS PICKER */}
      <Text style={styles.label}>Membro</Text>
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={memberId}
          onValueChange={(value) => setMemberId(value)}
        >
          <Picker.Item label="Selecione um membro" value="" />
          {members.map((item) => (
            <Picker.Item
              key={item.id}
              label={`${item.first_name} ${item.last_name}`}
              value={item.id}
            />
          ))}
        </Picker>
      </View>

      {/* CATEGORY PICKER */}
      <Text style={styles.label}>Categoria</Text>
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={categoryId}
          onValueChange={(value) => setCategoryId(value)}
        >
          <Picker.Item label="Selecione uma categoria" value="" />
          {categories.map((item) => (
            <Picker.Item
              key={item.id}
              label={item.name}
              value={item.id}
            />
          ))}
        </Picker>
      </View>

      {/* AMOUNT */}
      <TextInput
        placeholder="Valor"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        style={styles.input}
      />

      {/* PAYMENT METHOD */}
      <Text style={styles.label}>Método de Pagamento</Text>
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={paymentMethod}
          onValueChange={(value) => setPaymentMethod(value)}
        >
          <Picker.Item label="Dinheiro" value="CASH" />
          <Picker.Item label="M-Pesa" value="MPESA" />
          <Picker.Item label="e-Mola" value="EMOLA" />
          <Picker.Item label="Transferência" value="BANK" />
        </Picker>
      </View>

      {/* NOTES */}
      <TextInput
        placeholder="Observações"
        value={notes}
        onChangeText={setNotes}
        multiline
        style={[styles.input, { height: 100 }]}
      />

      {/* SAVE BUTTON */}
      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Guardar</Text>
      </TouchableOpacity>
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

  label: {
    marginBottom: 5,
    fontWeight: "600",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },

  pickerBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 15,
    overflow: "hidden",
  },

  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});