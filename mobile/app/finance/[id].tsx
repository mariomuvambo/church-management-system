import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  useLocalSearchParams,
  router,
} from "expo-router";

import {
  getExpense,
  deleteExpense,
} from "../../services/expenses";

export default function ExpenseDetailScreen() {

  const { id } = useLocalSearchParams();

  const [expense, setExpense] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExpense();
  }, []);

  const loadExpense = async () => {
    try {
      const data = await getExpense(Number(id));
      setExpense(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Eliminar despesa",
      "Tens certeza que queres eliminar esta despesa?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteExpense(Number(id));

              Alert.alert(
                "Sucesso",
                "Despesa eliminada"
              );

              router.replace("/finance");

            } catch (error) {
              console.log(error);
              Alert.alert("Erro", "Falha ao eliminar");
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        {expense.description}
      </Text>

      <Text>Categoria: {expense.category_name}</Text>
      <Text>Valor: {expense.amount} MT</Text>
      <Text>Data: {expense.expense_date}</Text>
      <Text>Fornecedor: {expense.supplier}</Text>
      <Text>Factura: {expense.invoice_number}</Text>

      {/* 🔥 BOTÕES DE AÇÃO */}
      <TouchableOpacity
        style={styles.editBtn}
        onPress={() =>
          router.push(`/finance/edit/${id}`)
        }
      >
        <Text style={styles.btnText}>Editar</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={handleDelete}
      >
        <Text style={styles.btnText}>Eliminar</Text>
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

  editBtn: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
    marginTop: 25,
    alignItems: "center",
  },

  deleteBtn: {
    backgroundColor: "#dc2626",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});