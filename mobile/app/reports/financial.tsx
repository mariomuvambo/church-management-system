import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from "react-native";

import { PieChart } from "react-native-chart-kit";

import {
  useEffect,
  useState,
} from "react";

import { Picker } from "@react-native-picker/picker";

import {
  getGoals,
} from "../../services/goals";

import {
  getFinancialReport,
} from "../../services/reports";

import {
  generateFinancialPDF,
} from "../../services/pdfReport";

import {
  getMonthlySummary,
} from "../../services/monthlyReport";

import {
  BarChart,
} from "react-native-chart-kit";
import { router } from "expo-router";



const screenWidth =
  Dimensions.get("window").width;

export default function FinancialReportScreen() {



  const [loading, setLoading] = useState(true);


  const [goals, setGoals] =
  useState<any[]>([]);

  const [report, setReport] =
    useState<any>(null);

  const [monthlyData, setMonthlyData] =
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

     const reportData =
      await getFinancialReport(
        month,
        year
      );

      const monthly =
      await getMonthlySummary();

      const goalsData =
      await getGoals();

      setReport(reportData);

      setMonthlyData(monthly);

      setGoals(goalsData);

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

    const monthLabels = [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
  ];

  const incomeMonths =
    monthlyData?.income || [];

  const expenseMonths =
    monthlyData?.expenses || [];

  const chartLabels =
    incomeMonths.map(
      (item: any) =>
        monthLabels[item.month - 1]
    );

  const incomeValues =
    incomeMonths.map(
      (item: any) =>
        Number(item.total)
    );

  const expenseValues =
    expenseMonths.map(
      (item: any) =>
        Number(item.total)
    );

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

        <TouchableOpacity
        style={styles.goalButton}
        onPress={() =>
          router.push("/finance/goals")
        }
        >
        <Text style={styles.goalButtonText}>
          🎯 Metas Financeiras
        </Text>
        </TouchableOpacity>

        <TouchableOpacity
        style={styles.pdfButton}
        onPress={() =>
          generateFinancialPDF(report)
        }
        >
        <Text style={styles.pdfButtonText}>
          📄 Exportar PDF
        </Text>
        </TouchableOpacity>
      

      <View>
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
        Metas Financeiras
      </Text>

      {
        goals.length > 0 ? (

        goals
            .filter(goal => goal.active)
            .map(goal => (

            <TouchableOpacity

              key={goal.id}

              style={styles.goalCard}

              onPress={() =>
                router.push(
                  `/finance/goals/${goal.id}`
                )
              }

            >

              <Text style={styles.goalTitle}>
                {goal.title}
              </Text>

              <View style={styles.goalBarContainer}>

                <View
                  style={[
                    styles.goalBar,
                    {
                      width: `${goal.progress}%`,
                    },
                  ]}
                />

              </View>

              <Text style={styles.goalText}>
                {goal.current_amount}
                {" / "}
                {goal.target_amount}
                MT
              </Text>

              <Text style={styles.goalPercent}>
                {goal.progress}%
              </Text>

              <Text
                  style={{
                    color: "#2563eb",
                    marginTop: 8,
                    fontWeight: "600",
                  }}
                >
                  Ver detalhes →
                </Text>

            </TouchableOpacity>

            ))

        )

          :

          (

            <Text>

              Nenhuma meta ativa.

            </Text>

          )
      }

      

      <Text style={styles.section}>
        Despesas por Categoria
      </Text>

      <Text style={styles.section}>
          Últimas Despesas
      </Text>

      {report?.latest_expenses?.length > 0 ? (

        report.latest_expenses.map(
          (
            item: any,
            index: number
          ) => (

            <View
              key={index}
              style={styles.expenseCard}
            >

              <Text
                style={{
                  fontWeight: "bold",
                }}
              >
                {item.description}
              </Text>

              <Text>
                {item.expense_date}
              </Text>

              <Text
                style={{
                  color: "#dc2626",
                }}
              >
                {item.amount} MT
              </Text>

            </View>
          )
        )

      ) : (

        <Text>
          Nenhuma despesa encontrada.
        </Text>

      )}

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

      <Text style={styles.section}>
  Evolução Mensal de Despesas
</Text>

  {monthlyData && expenseValues.length > 0 && (

      <BarChart
        data={{
          labels: chartLabels,
          datasets: [
            {
              data: expenseValues,
            },
          ],
        }}
        width={screenWidth - 30}
        height={220}
        yAxisLabel=""
        fromZero
        chartConfig={{
          backgroundGradientFrom: "#fff",
          backgroundGradientTo: "#fff",
          decimalPlaces: 0,
          color: (opacity = 1) =>
            `rgba(220, 38, 38, ${opacity})`,
          labelColor: (opacity = 1) =>
            `rgba(0,0,0,${opacity})`,
        }}
        style={{
          borderRadius: 16,
          marginVertical: 10,
        }}
      />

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
  pdfButton: {
  backgroundColor: "#dc2626",
  padding: 12,
  borderRadius: 8,
  alignItems: "center",
  marginBottom: 15,
},

pdfButtonText: {
  color: "#fff",
  fontWeight: "bold",
},
expenseCard: {
  backgroundColor: "#fff",
  padding: 15,
  borderRadius: 10,
  marginBottom: 8,
  borderWidth: 1,
  borderColor: "#eee",
},
goalButton: {
  backgroundColor: "#16a34a",
  padding: 12,
  borderRadius: 8,
  alignItems: "center",
  marginBottom: 10,
},

goalButtonText: {
  color: "#fff",
  fontWeight: "bold",
},

goalCard:{

backgroundColor:"#fff",

padding:15,

marginBottom:12,

borderRadius:10,

borderWidth:1,

borderColor:"#eee",

},

goalTitle:{

fontWeight:"bold",

fontSize:16,

marginBottom:8,

},

goalBarContainer:{

height:12,

backgroundColor:"#e5e7eb",

borderRadius:6,

overflow:"hidden",

marginBottom:8,

},

goalBar:{

height:"100%",

backgroundColor:"#16a34a",

},

goalText:{

color:"#555",

},

goalPercent:{

marginTop:4,

fontWeight:"bold",

color:"#16a34a",

},

});