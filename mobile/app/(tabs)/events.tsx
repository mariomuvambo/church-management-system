import {
  View,
  Text,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  useState,
  useEffect,
} from "react";

import { SafeAreaView } from "react-native-safe-area-context";

import { router } from "expo-router";

import { Ionicons } from "@expo/vector-icons";

import AppHeader from "../../components/AppHeader";

import {
  getEvents,
  searchEvents,
} from "../../services/events";

import {
  getEventDashboard,
} from "../../services/eventDashboard";

export default function EventsScreen() {

  const [events, setEvents] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {

    try {

      const dashboard = await getEventDashboard();
      setStats(dashboard);

      const data = await getEvents();
      setEvents(data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };

  const handleSearch = async (text: string) => {

    setSearch(text);

    if (!text.trim()) {

      loadEvents();
      return;

    }

    const data = await searchEvents(text);
    setEvents(data);

  };

  if (loading) {

    return (

      <View style={styles.loading}>

        <ActivityIndicator size="large"/>

      </View>

    );

  }

  return (

    <SafeAreaView
      style={styles.container}
    >

      <FlatList

        data={events}

        keyExtractor={(item) =>
          item.id.toString()
        }

        showsVerticalScrollIndicator={false}

        ListHeaderComponent={

          <>

            <AppHeader
              title="Eventos"
              subtitle="Agenda Paroquial"
              icon="calendar"
            />

            {stats && (

              <View style={styles.dashboardCard}>

                <Text style={styles.dashboardTitle}>
                  Dashboard de Eventos
                </Text>

                <View style={styles.row}>
                  <Text>Total Eventos</Text>
                  <Text>{stats.events}</Text>
                </View>

                <View style={styles.row}>
                  <Text>Participantes</Text>
                  <Text>{stats.participants}</Text>
                </View>

                <View style={styles.row}>
                  <Text>Taxa de Presença</Text>
                  <Text>{stats.attendance_rate}%</Text>
                </View>

              </View>

            )}

            <View style={styles.searchBox}>

              <Ionicons
                name="search"
                size={20}
                color="#64748b"
              />

              <TextInput
                placeholder="Pesquisar evento..."
                value={search}
                onChangeText={handleSearch}
                style={styles.input}
              />

            </View>

          </>

        }

        renderItem={({ item }) => (

          <TouchableOpacity

            style={styles.card}

            onPress={() =>
              router.push(`/events/${item.id}`)
            }

          >

            <View
              style={styles.cardHeader}
            >

              <Text style={styles.title}>

                {item.title}

              </Text>

              <Ionicons
                name="chevron-forward"
                size={22}
                color="#94a3b8"
              />

            </View>

            <View style={styles.infoRow}>

              <Ionicons
                name="location"
                size={16}
                color="#2563eb"
              />

              <Text style={styles.infoText}>
                {item.location}
              </Text>

            </View>

            <View style={styles.infoRow}>

              <Ionicons
                name="calendar"
                size={16}
                color="#16a34a"
              />

              <Text style={styles.infoText}>
                {item.start_date}
              </Text>

            </View>

            <View style={styles.infoRow}>

              <Ionicons
                name="people"
                size={16}
                color="#f59e0b"
              />

              <Text style={styles.infoText}>
                {item.participant_count} participantes
              </Text>

            </View>

            <View
              style={[
                styles.status,

                {
                  backgroundColor:
                    item.status === "Confirmado"
                      ? "#dcfce7"
                      : "#fee2e2",
                }

              ]}
            >

              <Text
                style={{
                  color:
                    item.status === "Confirmado"
                      ? "#15803d"
                      : "#dc2626",
                  fontWeight: "600",
                }}
              >

                {item.status}

              </Text>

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
paddingHorizontal:20,
},

loading:{
flex:1,
justifyContent:"center",
alignItems:"center",
},

dashboardCard:{
backgroundColor:"#fff",
padding:18,
borderRadius:18,
marginBottom:20,
elevation:4,
},

dashboardTitle:{
fontWeight:"bold",
fontSize:18,
marginBottom:15,
color:"#1e293b",
},

row:{
flexDirection:"row",
justifyContent:"space-between",
marginBottom:8,
},

searchBox:{
backgroundColor:"#fff",
borderRadius:15,
paddingHorizontal:15,
paddingVertical:12,
flexDirection:"row",
alignItems:"center",
marginBottom:20,
elevation:2,
},

input:{
flex:1,
marginLeft:10,
},

card:{
backgroundColor:"#fff",
padding:18,
borderRadius:18,
marginBottom:15,
elevation:3,
},

cardHeader:{
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center",
marginBottom:12,
},

title:{
fontSize:18,
fontWeight:"bold",
color:"#1e293b",
},

infoRow:{
flexDirection:"row",
alignItems:"center",
marginBottom:8,
},

infoText:{
marginLeft:8,
color:"#64748b",
},

status:{
alignSelf:"flex-start",
paddingHorizontal:12,
paddingVertical:6,
borderRadius:20,
marginTop:10,
}

});