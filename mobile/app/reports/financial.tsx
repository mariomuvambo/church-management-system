import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Dimensions,
} from "react-native";

import { PieChart } from "react-native-chart-kit";

import {
  useEffect,
  useState,
} from "react";

import { Picker } from "@react-native-picker/picker";

import {
  getFinancialReport,
} from "../../services/reports";

const screenWidth =
  Dimensions.get("window").width;

export default function FinancialReportScreen() {

  const [loading, setLoading] =
    useState(true);

  const [report, setReport] =
    useState<any>(null);

  const [month, setMonth] =
    useState(new Date().getMonth() + 1);

  const [year, setYear] =
    useState(new Date().getFullYear());

  useEffect(() => {
    loadReport();
  }, [month, year]);

  const loadReport = async () => {

    try {

      const data =
        await getFinancialReport(
          month,
          year
        );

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

  const colors = [
    "#2563eb",
    "#16a34a",
    "#dc2626",
    "#ca8a04",
    "#9333ea",
    "#0891b2",
  ];

  const chartData =
    report?.by_category?.map(
      (item: any, index: number) => ({
        name: item.category_name,
        amount: Number(item.total),
        color:
          colors[
            index % colors.length
          ],
        legendFontColor: "#333",
        legendFontSize: 12,
      })
    ) || [];

  return (

    <ScrollView style={styles.container}>

      <Text style={styles.title}>
        Relatório Financeiro
      </Text>

      <Picker
        selectedValue={month}
        onValueChange={setMonth}
        style={styles.picker}
      >
        <Picker.Item label="Janeiro" value={1} />
        <Picker.Item label="Fevereiro" value={2} />
        <Picker.Item label="Março" value={3} />
        <Picker.Item label="Abril" value={4} />
        <Picker.Item label="Maio" value={5} />
        <Picker.Item label="Junho" value={6} />
        <Picker.Item label="Julho" value={7} />
        <Picker.Item label="Agosto" value={8} />
        <Picker.Item label="Setembro" value={9} />
        <Picker.Item label="Outubro" value={10} />
        <Picker.Item label="Novembro" value={11} />
        <Picker.Item label="Dezembro" value={12} />
      </Picker>

      <Picker
        selectedValue={year}
        onValueChange={setYear}
        style={styles.picker}
      >
        <Picker.Item label="2025" value={2025} />
        <Picker.Item label="2026" value={2026} />
        <Picker.Item label="2027" value={2027} />
      </Picker>

      <View
        style={[
          styles.card,
          {
            backgroundColor:
              "#dcfce7",
          },
        ]}
      >
        <Text style={styles.label}>
          💰 Receita
        </Text>

        <Text style={styles.value}>
          {report?.income ?? 0} MT
        </Text>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor:
              "#fee2e2",
          },
        ]}
      >
        <Text style={styles.label}>
          💸 Despesas
        </Text>

        <Text style={styles.value}>
          {report?.expenses ?? 0} MT
        </Text>
      </View>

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

      <Text style={styles.section}>
        Despesas por Categoria
      </Text>

      {chartData.length > 0 && (

        <PieChart
          data={chartData}
          width={screenWidth - 30}
          height={220}
          accessor="amount"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
          chartConfig={{
            color: () => "#000",
          }}
        />

      )}

      {report?.by_category?.length > 0 ? (

        report.by_category.map(
          (
            item: any,
            index: number
          ) => (

            <View
              key={index}
              style={
                styles.categoryCard
              }
            >
              <Text>
                {item.category_name}
              </Text>

              <Text
                style={{
                  fontWeight:
                    "bold",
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

  picker: {
    backgroundColor: "#fff",
    marginBottom: 10,
    borderRadius: 8,
  },

});