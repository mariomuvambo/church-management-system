import {
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";

import Colors from "../../theme/colors";

type ButtonVariant =
  | "primary"
  | "success"
  | "danger"
  | "warning";

type Props = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
};

export default function PrimaryButton({
  title,
  onPress,
  variant = "primary",
}: Props) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: Colors[variant],
        },
      ]}
      activeOpacity={0.9}
      onPress={onPress}
    >
      <Text style={styles.text}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",

    elevation: 3,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

  text: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});