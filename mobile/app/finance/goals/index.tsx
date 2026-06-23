import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  router,
} from "expo-router";

import {
  getGoals,
} from "../../../services/goals";

export default function GoalsScreen() {

  const [goals, setGoals] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {

    try {

      const data =
        await getGoals();

      setGoals(data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }
  };

  if (loading) {

    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        Metas Financeiras
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          router.push(
            "/finance/goals/create"
          )
        }
      >
        <Text style={styles.buttonText}>
          + Nova Meta
        </Text>
      </TouchableOpacity>

      <FlatList
        data={goals}
        keyExtractor={(item) =>
          item.id.toString()
        }
        renderItem={({ item }) => (

          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push(
                `/finance/goals/${item.id}`
              )
            }
          >

            <Text style={styles.goalTitle}>
              {item.title}
            </Text>

            <Text>
              Meta:
              {" "}
              {item.target_amount}
              {" "}
              MT
            </Text>

            <Text>
              Atual:
              {" "}
              {item.current_amount}
              {" "}
              MT
            </Text>

            <Text
              style={styles.progress}
            >
              {item.progress}%
            </Text>

          </TouchableOpacity>

        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 15,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
  },

  button: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },

  goalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },

  progress: {
    marginTop: 5,
    color: "#16a34a",
    fontWeight: "bold",
  },

});