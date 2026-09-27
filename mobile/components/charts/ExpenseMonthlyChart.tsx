import React from "react";

import {
  Dimensions,
} from "react-native";

import {
  BarChart,
} from "react-native-chart-kit";

import Colors from "../../theme/colors";

const screenWidth =
  Dimensions.get("window").width;

type Props = {
  data: any;
};

export default function ExpenseMonthlyChart({
  data,
}: Props) {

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

  const expenseMonths =
    data?.expenses || [];

  const labels =
    expenseMonths.map(
      (item: any) =>
        monthLabels[item.month - 1]
    );

  const values =
    expenseMonths.map(
      (item: any) =>
        Number(item.total)
    );

  return (
    <BarChart
      data={{
        labels,
        datasets: [
          {
            data: values,
          },
        ],
      }}
      width={screenWidth - 40}
      height={250}
      fromZero
      yAxisLabel=""
      yAxisSuffix=" MT"
      chartConfig={{
        backgroundGradientFrom:
          Colors.white,

        backgroundGradientTo:
          Colors.white,

        decimalPlaces: 0,

        color: () =>
          Colors.danger,

        labelColor: () =>
          Colors.textPrimary,

        barPercentage: 0.6,
      }}
      style={{
        borderRadius: 16,
      }}
    />
  );
}