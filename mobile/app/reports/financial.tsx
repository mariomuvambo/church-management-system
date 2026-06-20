import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  getFinancialReport,
} from "../../services/reports";

export default function FinancialReportScreen() {

  const [loading, setLoading] =
    useState(true);

  const [report, setReport] =
    useState<any>(null);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {

    try {

      const data =
        await getFinancialReport();

      console.log(
        "REPORT:",
        JSON.stringify(data, null, 2)
      );

      setReport(data);

    } catch (error) {

      console.log(
        "Erro relatório:",
        error
      );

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

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.title}>
        Relatório Financeiro
      </Text>

      {/* Receita */}
      <View
        style={[
          styles.card,
          { backgroundColor: "#dcfce7" },
        ]}
      >
        <Text style={styles.label}>
          💰 Receita
        </Text>

        <Text style={styles.value}>
          {report?.income ?? 0} MT
        </Text>
      </View>

      {/* Despesas */}
      <View
        style={[
          styles.card,
          { backgroundColor: "#fee2e2" },
        ]}
      >
        <Text style={styles.label}>
          💸 Despesas
        </Text>

        <Text style={styles.value}>
          {report?.expenses ?? 0} MT
        </Text>
      </View>

      {/* Saldo */}
      <View
        style={[
          styles.card,
          {
            backgroundColor:
              report?.balance >= 0
                ? "#dbeafe"
                : "#fecaca",
          },
        ]}
      >
        <Text style={styles.label}>
          📊 Saldo
        </Text>

        <Text style={styles.value}>
          {report?.balance ?? 0} MT
        </Text>
      </View>

      {/* Categorias */}
      <Text style={styles.section}>
        Despesas por Categoria
      </Text>

      {report?.by_category?.length > 0 ? (

        report.by_category.map(
          (
            item: any,
            index: number
          ) => (

            <View
              key={index}
              style={styles.categoryCard}
            >
              <Text>
                {item.category_name}
              </Text>

              <Text
                style={{
                  fontWeight: "bold",
                }}
              >
                {item.total} MT
              </Text>

            </View>
          )
        )

      ) : (

        <Text
          style={{
            color: "#666",
            marginTop: 10,
          }}
        >
          Nenhuma despesa encontrada.
        </Text>

      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 15,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  card: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },

  label: {
    color: "#555",
    marginBottom: 5,
  },

  value: {
    fontSize: 22,
    fontWeight: "bold",
  },

  section: {
    marginTop: 20,
    marginBottom: 10,
    fontSize: 18,
    fontWeight: "bold",
  },

  categoryCard: {
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
  },

});