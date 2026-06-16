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

      setReport(data);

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

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.title}>
        Relatório Financeiro
      </Text>

      <View style={styles.card}>

        <Text style={styles.label}>
          Total Arrecadado
        </Text>

        <Text style={styles.value}>
          {report.total_contributions} MT
        </Text>

      </View>

      <View style={styles.card}>

        <Text style={styles.label}>
          Este Mês
        </Text>

        <Text style={styles.value}>
          {report.this_month} MT
        </Text>

      </View>

      <View style={styles.card}>

        <Text style={styles.label}>
          Contribuintes
        </Text>

        <Text style={styles.value}>
          {report.contributors}
        </Text>

      </View>

      <Text style={styles.section}>
        Por Categoria
      </Text>

      {report.by_category?.map(
        (item: any, index: number) => (
          <View
            key={index}
            style={styles.categoryCard}
          >
            <Text>
              {item.category_name}
            </Text>

            <Text>
              {item.total} MT
            </Text>
          </View>
        )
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
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },

  label: {
    color: "#666",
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
  },

});