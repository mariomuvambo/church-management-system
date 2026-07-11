import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { router } from "expo-router";

export default function GoalCard({

  goal

}: any) {

  return (

    <TouchableOpacity

      style={styles.card}

      onPress={() =>
        router.push(
          `/finance/goals/${goal.id}`
        )
      }

    >

      <Text style={styles.title}>
        {goal.title}
      </Text>

      <Text style={styles.amount}>
        {goal.current_amount} MT de {goal.target_amount} MT
      </Text>

      <View style={styles.progressBackground}>

        <View
          style={[
            styles.progress,

            {
              width: `${goal.progress}%`
            }

          ]}
        />

      </View>

      <Text style={styles.percent}>
        {goal.progress}% concluído
      </Text>

    </TouchableOpacity>

  );

}

const styles = StyleSheet.create({

  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    marginBottom: 15,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },

  title: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#1e293b",
  },

  amount: {
    marginTop: 8,
    color: "#64748b",
  },

  progressBackground: {
    marginTop: 12,
    height: 10,
    backgroundColor: "#e2e8f0",
    borderRadius: 10,
    overflow: "hidden",
  },

  progress: {
    height: "100%",
    backgroundColor: "#16a34a",
  },

  percent: {
    marginTop: 8,
    fontWeight: "bold",
    color: "#16a34a",
  }

});