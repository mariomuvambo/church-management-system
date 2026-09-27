import { View } from "react-native";

import PrimaryButton from "../forms/PrimaryButton";

type Props = {
  onGoals: () => void;
  onExport: () => void;
};

export default function ReportActions({
  onGoals,
  onExport,
}: Props) {
  return (
    <View
      style={{
        gap: 12,
        marginBottom: 20,
      }}
    >
      <PrimaryButton
        title="🎯 Metas Financeiras"
        onPress={onGoals}
      />

      <PrimaryButton
        title="📄 Exportar PDF"
        onPress={onExport}
      />
    </View>
  );
}