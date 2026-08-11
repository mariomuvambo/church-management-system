import React from "react";

import {
  Dimensions,
} from "react-native";

import {
  PieChart,
} from "react-native-chart-kit";

import Colors from "../../theme/colors";

const screenWidth =
  Dimensions.get("window").width;

type Props = {
  data: any[];
};

export default function CategoryPieChart({
  data,
}: Props) {

  const colors = [
    "#2563eb",
    "#16a34a",
    "#dc2626",
    "#ca8a04",
    "#9333ea",
    "#0891b2",
    "#f97316",
  ];

  const chartData =
    data.map((item, index) => ({
      name: item.category_name,
      amount: Number(item.total),
      color:
        colors[index % colors.length],
      legendFontColor:
        Colors.textPrimary,
      legendFontSize: 12,
    }));

  return (
    <PieChart
      data={chartData}
      width={screenWidth - 40}
      height={240}
      accessor="amount"
      backgroundColor="transparent"
      paddingLeft="10"
      absolute
      chartConfig={{
        color: () =>
          Colors.textPrimary,
      }}
    />
  );
}