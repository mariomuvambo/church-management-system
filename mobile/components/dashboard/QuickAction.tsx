import { TouchableOpacity, Text, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

type Props = {
  title: string;
  icon: any;
  color?: string;
  onPress: () => void;
};

export default function QuickAction({
  title,
  icon,
  color = "#2563eb",
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
    >
      <Ionicons
        name={icon}
        size={30}
        color={color}
      />

      <Text style={styles.title}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({

  card:{

    width:"48%",

    backgroundColor:"#fff",

    padding:20,

    borderRadius:18,

    alignItems:"center",

    marginBottom:15,

    elevation:3,

    shadowColor:"#000",

    shadowOpacity:.08,

    shadowRadius:8

  },

  title:{

    marginTop:10,

    textAlign:"center",

    fontWeight:"600",

    color:"#334155"

  }

});