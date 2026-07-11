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

import { SafeAreaView } from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

import AppHeader from "../../components/AppHeader";

import {
  getSacramentDashboard,
} from "../../services/sacramentDashboard";

import {
  getSacraments,
} from "../../services/sacraments";

export default function SacramentsScreen() {

  const [stats, setStats] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [sacraments, setSacraments] = useState<any[]>([]);

  useEffect(() => {
    loadSacraments();
  }, []);

  const loadSacraments = async () => {

    try {

      const dashboard =
        await getSacramentDashboard();

      const data =
        await getSacraments();

      setStats(dashboard);

      setSacraments(data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };

  if (loading) {

    return (

      <View style={styles.loading}>

        <ActivityIndicator
          size="large"
          color="#2563eb"
        />

      </View>

    );

  }

  return (

    <SafeAreaView style={styles.container}>

      <FlatList

        data={sacraments}

        keyExtractor={(item) =>
          item.id.toString()
        }

        contentContainerStyle={{
          padding:20,
          paddingBottom:40,
        }}

        ListHeaderComponent={

          <>
            <AppHeader
              title="Sacramentos"
              subtitle="Registos Sacramentais"
              icon="ribbon"
            />

            {stats && (

              <View style={styles.dashboardCard}>

                <Text style={styles.dashboardTitle}>
                  Dashboard dos Sacramentos
                </Text>

                <View style={styles.row}>
                  <Text style={styles.label}>
                    Total
                  </Text>

                  <Text style={styles.value}>
                    {stats.total}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>
                    Batismos
                  </Text>

                  <Text style={styles.value}>
                    {stats.baptisms}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>
                    Comunhões
                  </Text>

                  <Text style={styles.value}>
                    {stats.communions}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>
                    Crismas
                  </Text>

                  <Text style={styles.value}>
                    {stats.confirmations}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>
                    Casamentos
                  </Text>

                  <Text style={styles.value}>
                    {stats.marriages}
                  </Text>
                </View>

              </View>

            )}

          </>

        }

        ListEmptyComponent={

          <View style={styles.empty}>

            <Ionicons
              name="albums-outline"
              size={70}
              color="#cbd5e1"
            />

            <Text style={styles.emptyText}>
              Nenhum sacramento encontrado.
            </Text>

          </View>

        }

        renderItem={({ item }) => (

          <TouchableOpacity

            style={styles.card}

            activeOpacity={0.8}

            onPress={() =>
              router.push(`/sacraments/${item.id}`)
            }

          >

            <View style={styles.cardHeader}>

              <View>

                <Text style={styles.memberName}>
                  {item.member_name}
                </Text>

                <Text style={styles.type}>
                  {item.sacrament_type}
                </Text>

                <Text style={styles.date}>
                  📅 {item.date}
                </Text>

              </View>

              <Ionicons
                name="chevron-forward"
                size={22}
                color="#94a3b8"
              />

            </View>

          </TouchableOpacity>

        )}

      />

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#f4f7fb",
  },

  loading:{
    flex:1,
    justifyContent:"center",
    alignItems:"center",
  },

  dashboardCard:{
    backgroundColor:"#fff",
    borderRadius:18,
    padding:20,
    marginBottom:20,

    elevation:4,

    shadowColor:"#000",

    shadowOpacity:0.08,

    shadowRadius:8,
  },

  dashboardTitle:{
    fontSize:18,
    fontWeight:"700",
    color:"#1e293b",
    marginBottom:18,
  },

  row:{
    flexDirection:"row",
    justifyContent:"space-between",
    marginBottom:12,
  },

  label:{
    color:"#64748b",
    fontSize:15,
  },

  value:{
    fontWeight:"700",
    fontSize:16,
    color:"#1e293b",
  },

  card:{
    backgroundColor:"#fff",
    borderRadius:18,
    padding:18,
    marginBottom:15,

    elevation:3,

    shadowColor:"#000",

    shadowOpacity:0.06,

    shadowRadius:6,
  },

  cardHeader:{
    flexDirection:"row",
    justifyContent:"space-between",
    alignItems:"center",
  },

  memberName:{
    fontSize:17,
    fontWeight:"700",
    color:"#1e293b",
  },

  type:{
    marginTop:8,
    color:"#2563eb",
    fontWeight:"600",
    fontSize:15,
  },

  date:{
    marginTop:8,
    color:"#94a3b8",
    fontSize:14,
  },

  empty:{
    marginTop:70,
    alignItems:"center",
  },

  emptyText:{
    marginTop:15,
    fontSize:16,
    color:"#64748b",
  },

});