import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  title: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
};

export default function AppHeader({
  title,
  subtitle,
  icon = "grid",
}: Props) {

  return (

    <View style={styles.container}>

      <View style={styles.iconContainer}>

        <Ionicons
          name={icon}
          size={30}
          color="#fff"
        />

      </View>

      <View style={{ flex: 1 }}>

        <Text style={styles.title}>
          {title}
        </Text>

        {subtitle && (

          <Text style={styles.subtitle}>
            {subtitle}
          </Text>

        )}

      </View>

    </View>

  );

}

const styles = StyleSheet.create({

  container:{

    flexDirection:"row",

    alignItems:"center",

    paddingVertical:12,

    marginBottom:24,

},

  iconContainer: {

    width: 55,

    height: 55,

    borderRadius: 15,

    backgroundColor: "#2563eb",

    justifyContent: "center",

    alignItems: "center",

    marginRight: 15,

    elevation: 5,

  },

  title: {

    fontSize: 28,

    fontWeight: "bold",

    color: "#1e293b",

  },

  subtitle: {

    marginTop: 4,

    color: "#64748b",

    fontSize: 14,

  },

});