import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  FlatList,
  Alert,


} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  useLocalSearchParams,
  router,
} from "expo-router";

import {
  getGoalById,
  deleteGoal,
} from "../../../services/goals";

export default function GoalDetailsScreen() {

  const { id } =
    useLocalSearchParams();

  const [loading, setLoading] =
    useState(true);

  const [goal, setGoal] =
    useState<any>(null);

  useEffect(() => {

    if (id) {
      loadGoal();
    }

  }, [id]);

  const loadGoal = async () => {

    try {

      const data =
        await getGoalById(
          Number(id)
        );

      setGoal(data);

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

  if (!goal) {

    return (
      <View style={styles.center}>
        <Text>
          Meta não encontrada
        </Text>
      </View>
    );
  }

  const removeGoal = () => {

  Alert.alert(
    "Eliminar Meta",
    "Tem certeza que deseja eliminar esta meta?",

    [
      {
        text: "Cancelar",
        style: "cancel",
      },

      {

        text: "Eliminar",

        style: "destructive",

        onPress: async () => {

          try {

            await deleteGoal(
              Number(id)
            );

            router.replace(
              "/finance/goals"
            );

          } catch (error) {

            console.log(error);

          }

        },

      },

    ]

  );

};

  const progress =
    Number(goal.progress || 0);

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        {goal.title}
      </Text>

      <View style={styles.card}>

        <Text style={styles.label}>
          Valor Alvo
        </Text>

        <Text style={styles.value}>
          {goal.target_amount} MT
        </Text>

      </View>

      <View style={styles.card}>

        <Text style={styles.label}>
          Valor Atual
        </Text>

        <Text style={styles.value}>
          {goal.current_amount} MT
        </Text>

      </View>

      <Text style={styles.label}>
        Progresso
      </Text>

      <View style={styles.progressContainer}>

        <View
          style={[
            styles.progressBar,
            {
              width: `${Math.min(
                progress,
                100
              )}%`,
            },
          ]}
        />

      </View>

      <Text style={styles.progressText}>
        {progress.toFixed(1)}%
      </Text>

      <Text style={styles.contributor}>
        Contribuições
      </Text>

      {goal?.contributions?.length > 0 ? (

        <FlatList
          data={goal.contributions}
          scrollEnabled={false}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (

            <View style={styles.contributionCard}>

              <Text style={styles.contributor}>
                {item.contributor_name || "Anónimo"}
              </Text>

              <Text style={styles.amount}>
                {item.amount} MT
              </Text>

              <Text style={styles.date}>
                {item.contribution_date}
              </Text>

            </View>

          )}
        />

      ) : (

        <Text style={{ color: "#777" }}>
          Ainda não existem contribuições.
        </Text>

      )}

      <TouchableOpacity
          style={[
            styles.button,
            {
              backgroundColor:"#ca8a04",
              marginBottom:10,
            }
          ]}
          onPress={() =>
            router.push(
              `/finance/goals/edit/${id}`
            )
          }
        >

          <Text style={styles.buttonText}>
            ✏ Editar Meta
          </Text>

        </TouchableOpacity>

      

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          router.push(
            `/finance/goals/${id}/contribute`
          )
        }
      >


        <Text style={styles.buttonText}>
          + Registrar Contribuição
        </Text>

      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.button,
          {
            backgroundColor: "#dc2626",
            marginTop: 10,
          },
        ]}
        onPress={removeGoal}
      >

        <Text style={styles.buttonText}>
          🗑 Eliminar Meta
        </Text>

      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8fafc",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  label: {
    color: "#6b7280",
    marginBottom: 5,
  },

  value: {
    fontSize: 20,
    fontWeight: "bold",
  },

  progressContainer: {
    height: 20,
    backgroundColor: "#e5e7eb",
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 10,
  },

  progressBar: {
    height: "100%",
    backgroundColor: "#16a34a",
  },

  progressText: {
    marginTop: 8,
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },

  button: {
    marginTop: 25,
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  contributionCard: {
  backgroundColor: "#fff",
  padding: 15,
  borderRadius: 10,
  marginBottom: 10,
  borderWidth: 1,
  borderColor: "#eee",
},

contributor: {
  fontSize: 16,
  fontWeight: "bold",
},

amount: {
  color: "#16a34a",
  marginTop: 4,
  fontWeight: "600",
},

date: {
  color: "#777",
  marginTop: 4,
},

});