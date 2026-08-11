import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";

import PageContainer from "../../components/layout/PageContainer";
import AppHeader from "../../components/layout/AppHeader";
import SectionTitle from "../../components/layout/SectionTitle";

import MonthlyFilter from "../../components/reports/MonthlyFilter";
import ReportSummary from "../../components/reports/ReportSummary";
import ReportActions from "../../components/reports/ReportActions";
import FinancialGoalsList from "../../components/reports/FinancialGoalsList";
import LatestExpenses from "../../components/reports/LatestExpenses";
import ExpenseCategoryChart from "../../components/reports/ExpenseCategoryChart";
import MonthlyExpenseChart from "../../components/reports/MonthlyExpenseChart";

import { getFinancialReport } from "../../services/reports";
import { getGoals } from "../../services/goals";
import { getMonthlySummary } from "../../services/monthlyReport";
import { generateFinancialPDF } from "../../services/pdfReport";

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#dc2626",
  "#ca8a04",
  "#9333ea",
  "#0891b2",
];

const MONTH_LABELS = [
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

export default function FinancialReportScreen() {

  const [loading, setLoading] = useState(true);

  const [report, setReport] = useState<any>(null);

  const [monthly, setMonthly] = useState<any>(null);

  const [goals, setGoals] = useState<any[]>([]);

  const [month, setMonth] = useState(
    new Date().getMonth() + 1
  );

  const [year, setYear] = useState(
    new Date().getFullYear()
  );

  useEffect(() => {
    loadData();
  }, [month, year]);

  async function loadData() {

    try {

      const [
        reportData,
        monthlyData,
        goalsData,
      ] = await Promise.all([
        getFinancialReport(month, year),
        getMonthlySummary(),
        getGoals(),
      ]);

      setReport(reportData);

      setMonthly(monthlyData);

      setGoals(goalsData);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  }

  if (loading) {

    return (

      <View
        style={{
          flex:1,
          justifyContent:"center",
          alignItems:"center",
        }}
      >

        <ActivityIndicator size="large"/>

      </View>

    );

  }

  const chartData =
    report?.by_category?.map((item:any,index:number)=>({

      name:item.category_name,

      amount:Number(item.total),

      color:COLORS[index % COLORS.length],

      legendFontColor:"#333",

      legendFontSize:12,

    })) || [];

  const labels =
    monthly?.expenses?.map(
      (item:any)=>MONTH_LABELS[item.month-1]
    ) || [];

  const values =
    monthly?.expenses?.map(
      (item:any)=>Number(item.total)
    ) || [];

  return (

    <PageContainer>

      <AppHeader

        title="Relatório Financeiro"

        subtitle="Resumo Financeiro"

        icon="analytics"

      />

      <MonthlyFilter

        month={month}

        year={year}

        onMonthChange={setMonth}

        onYearChange={setYear}

      />

      <ReportActions

        onGoals={()=>

          router.push("/finance/goals")

        }

        onExport={()=>

          generateFinancialPDF(report)

        }

      />

      <ReportSummary

        income={Number(report.income)}

        expenses={Number(report.expenses)}

        balance={Number(report.balance)}

      />

      <SectionTitle
        title="Metas Financeiras"
      />

      <FinancialGoalsList

        goals={goals}

      />

      <SectionTitle
        title="Últimas Despesas"
      />

      <LatestExpenses

        expenses={report.latest_expenses}

      />

      <SectionTitle
        title="Despesas por Categoria"
      />

      <ExpenseCategoryChart

        data={chartData}

      />

      <SectionTitle
        title="Evolução Mensal"
      />

      <MonthlyExpenseChart

        labels={labels}

        values={values}

      />

    </PageContainer>

  );

}