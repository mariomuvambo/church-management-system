import { View, Text, StyleSheet } from "react-native";

type Item = {
  label: string;
  value: string | number;
  color?: string;
};

type Props = {
  title: string;
  items: Item[];
};

export default function StatsCard({
  title,
  items,
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        {title}
      </Text>

      {items.map((item, index) => (
        <View
          key={index}
          style={styles.row}
        >
          <Text style={styles.label}>
            {item.label}
          </Text>

          <Text
            style={[
              styles.value,
              item.color && {
                color: item.color,
              },
            ]}
          >
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({

  card:{

    backgroundColor:"#fff",

    borderRadius:18,

    padding:18,

    marginBottom:20,

    elevation:4,

    shadowColor:"#000",

    shadowOpacity:0.08,

    shadowRadius:8,

  },

  title:{

    fontSize:18,

    fontWeight:"bold",

    color:"#1e293b",

    marginBottom:15,

  },

  row:{

    flexDirection:"row",

    justifyContent:"space-between",

    marginBottom:10,

  },

  label:{

    color:"#64748b",

    fontSize:15,

  },

  value:{

    fontWeight:"bold",

    color:"#2563eb",

  }

});