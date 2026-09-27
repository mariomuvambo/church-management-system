import {
  View,
  StyleSheet,
} from "react-native";

import { router } from "expo-router";

import PrimaryButton from "../forms/PrimaryButton";

import { generateFinancialPDF } from "../../services/pdfReport";

type Props = {
  report: any;
};

export default function ReportActions({
  report,
}: Props) {
  return (
    <View style={styles.container}>

      <PrimaryButton
        title="🎯 Metas Financeiras"
        onPress={() =>
          router.push("/finance/goals")
        }
      />

      <View style={styles.spacing} />

      <PrimaryButton
        title="📄 Exportar PDF"
        variant="danger"
        onPress={() =>
          generateFinancialPDF(report)
        }
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    marginBottom: 20,
  },

  spacing: {
    height: 12,
  },

});