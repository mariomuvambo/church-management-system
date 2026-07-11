import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  useState,
  useEffect,
} from "react";

import { router } from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader";

import { Ionicons } from "@expo/vector-icons";

import {
  getExpenses,
} from "../../services/expenses";

import {
  getFinanceDashboard,
} from "../../services/financeDashboard";

export default function FinanceScreen() {

  const [loading, setLoading] =
    useState(true);

  const [stats, setStats] =
    useState<any>(null);

  const [expenses, setExpenses] =
    useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {

    try {

      const dashboard =
        await getFinanceDashboard();

      const data =
        await getExpenses();

      setStats(dashboard);

      setExpenses(data);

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

    <SafeAreaView
      style={styles.safeArea}
    >

      <FlatList

        data={expenses}

        keyExtractor={(item: any) =>
          item.id.toString()
        }

        ListHeaderComponent={

          <>

            <AppHeader

              title="Finanças"

              subtitle="Gestão Financeira"

              icon="wallet"

            />

            <View style={styles.summaryCard}>

              <Text style={styles.summaryTitle}>
                Resumo Financeiro
              </Text>

              <View style={styles.summaryRow}>

                <Text style={styles.label}>
                  💰 Receita
                </Text>

                <Text style={styles.green}>
                  {stats.income} MT
                </Text>

              </View>

              <View style={styles.summaryRow}>

                <Text style={styles.label}>
                  💸 Despesas
                </Text>

                <Text style={styles.red}>
                  {stats.expenses} MT
                </Text>

              </View>

              <View style={styles.summaryRow}>

                <Text style={styles.label}>
                  📈 Saldo
                </Text>

                <Text style={styles.blue}>
                  {stats.balance} MT
                </Text>

              </View>

            </View>

            <TouchableOpacity

              style={styles.button}

              onPress={() =>
                router.push("/finance/create")
              }

            >

              <Ionicons

                name="add-circle"

                size={22}

                color="#fff"

              />

              <Text style={styles.buttonText}>

                Nova Despesa

              </Text>

            </TouchableOpacity>

          </>

        }

        renderItem={({ item }) => (

          <TouchableOpacity

            style={styles.expenseCard}

            onPress={() =>
              router.push(`/finance/${item.id}`)
            }

          >

            <View
              style={styles.row}
            >

              <View style={{ flex: 1 }}>

                <Text style={styles.name}>

                  {item.description}

                </Text>

                <Text style={styles.category}>

                  {item.category_name}

                </Text>

              </View>

              <Ionicons

                name="chevron-forward"

                size={22}

                color="#94a3b8"

              />

            </View>

            <View
              style={styles.infoRow}
            >

              <Ionicons

                name="cash"

                size={18}

                color="#16a34a"

              />

              <Text style={styles.amount}>

                {item.amount} MT

              </Text>

            </View>

            <View
              style={styles.infoRow}
            >

              <Ionicons

                name="calendar"

                size={18}

                color="#64748b"

              />

              <Text style={styles.date}>

                {item.expense_date}

              </Text>

            </View>

          </TouchableOpacity>

        )}

        showsVerticalScrollIndicator={false}

        contentContainerStyle={{
          paddingBottom:40
        }}

      />

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

safeArea:{
flex:1,
backgroundColor:"#f4f7fb",
},

center:{
flex:1,
justifyContent:"center",
alignItems:"center",
},

summaryCard:{
backgroundColor:"#fff",
padding:20,
borderRadius:18,
marginBottom:20,
elevation:4,
shadowColor:"#000",
shadowOpacity:0.08,
shadowRadius:8,
},

summaryTitle:{
fontSize:18,
fontWeight:"bold",
marginBottom:15,
color:"#1e293b",
},

summaryRow:{
flexDirection:"row",
justifyContent:"space-between",
marginBottom:12,
},

label:{
fontSize:15,
color:"#64748b",
},

green:{
fontWeight:"bold",
color:"#16a34a",
},

red:{
fontWeight:"bold",
color:"#dc2626",
},

blue:{
fontWeight:"bold",
color:"#2563eb",
},

button:{
backgroundColor:"#2563eb",
padding:15,
borderRadius:15,
marginBottom:20,
flexDirection:"row",
justifyContent:"center",
alignItems:"center",
},

buttonText:{
marginLeft:8,
color:"#fff",
fontWeight:"bold",
fontSize:16,
},

expenseCard:{
backgroundColor:"#fff",
padding:18,
borderRadius:18,
marginBottom:15,
elevation:3,
shadowColor:"#000",
shadowOpacity:0.08,
shadowRadius:8,
},

row:{
flexDirection:"row",
alignItems:"center",
},

name:{
fontSize:17,
fontWeight:"bold",
color:"#1e293b",
},

category:{
marginTop:5,
fontSize:14,
color:"#64748b",
},

infoRow:{
flexDirection:"row",
alignItems:"center",
marginTop:12,
},

amount:{
marginLeft:8,
fontWeight:"bold",
color:"#16a34a",
},

date:{
marginLeft:8,
color:"#64748b",
},

});