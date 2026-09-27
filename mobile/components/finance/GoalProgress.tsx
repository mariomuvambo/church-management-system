import {
  View,
  Text,
} from "react-native";

type Props = {
  current: number;
  target: number;
  percent: number;
};

export default function GoalProgress({
  current,
  target,
  percent,
}: Props) {
  return (
    <>

      <View
        style={{
          height: 12,
          backgroundColor: "#e5e7eb",
          borderRadius: 6,
          overflow: "hidden",
          marginTop: 12,
        }}
      >

        <View
          style={{
            width: `${percent}%`,
            height: "100%",
            backgroundColor: "#16a34a",
          }}
        />

      </View>

      <Text
        style={{
          marginTop: 8,
          color: "#64748b",
        }}
      >
        {current} / {target}
      </Text>

    </>
  );
}