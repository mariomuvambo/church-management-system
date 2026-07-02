import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Switch,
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
  updateGoal,
} from "../../../../services/goals";

export default function EditGoalScreen() {

  const { id } =
    useLocalSearchParams();

  const [loading, setLoading] =
    useState(true);

  const [title, setTitle] =
    useState("");

  const [targetAmount, setTargetAmount] =
    useState("");

  const [active, setActive] =
    useState(true);

  useEffect(() => {

    loadGoal();

  }, []);

  const loadGoal = async () => {

    try {

      const goal =
        await getGoalById(Number(id));

      setTitle(goal.title);

      setTargetAmount(
        goal.target_amount.toString()
      );

      setActive(goal.active);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };

  const saveGoal = async () => {

    try {

      await updateGoal(
        Number(id),
        {
          title,
          target_amount:
            Number(targetAmount),
          active,
        }
      );

      router.back();

    } catch (error) {

      console.log(error);

    }

  };

  if (loading) {

    return (

      <View style={styles.center}>

        <ActivityIndicator size="large"/>

      </View>

    );

  }

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        Editar Meta
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Título"
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        style={styles.input}
        placeholder="Valor alvo"
        keyboardType="numeric"
        value={targetAmount}
        onChangeText={setTargetAmount}
      />

      <View style={styles.switchRow}>

        <Text>
          Meta Ativa
        </Text>

        <Switch
          value={active}
          onValueChange={setActive}
        />

      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={saveGoal}
      >

        <Text style={styles.buttonText}>
          Guardar Alterações
        </Text>

      </TouchableOpacity>

    </View>

  );

}

const styles = StyleSheet.create({

  container:{
    flex:1,
    padding:20,
    backgroundColor:"#f8fafc",
  },

  center:{
    flex:1,
    justifyContent:"center",
    alignItems:"center",
  },

  title:{
    fontSize:24,
    fontWeight:"bold",
    marginBottom:20,
  },

  input:{
    backgroundColor:"#fff",
    borderWidth:1,
    borderColor:"#ddd",
    borderRadius:8,
    padding:12,
    marginBottom:15,
  },

  switchRow:{
    flexDirection:"row",
    justifyContent:"space-between",
    alignItems:"center",
    marginBottom:20,
  },

  button:{
    backgroundColor:"#2563eb",
    padding:15,
    borderRadius:10,
    alignItems:"center",
  },

  buttonText:{
    color:"#fff",
    fontWeight:"bold",
    fontSize:16,
  },

});