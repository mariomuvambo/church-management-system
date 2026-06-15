import {
  View,
  Text,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";

import {
  useState,
  useEffect,
} from "react";

import { router } from "expo-router";

import {
  getEvents,
  searchEvents,
} from "../../services/events";

import {
  getEventDashboard
} from "../../services/eventDashboard";

export default function EventsScreen() {

  const [events, setEvents] =
    useState([]);

  const [stats, setStats] =
    useState<any>(null);

  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents =
    async () => {

      try {

        const dashboard =
          await getEventDashboard();

        setStats(dashboard);

        const data =
          await getEvents();

        setEvents(data);

      } catch (error) {

        console.log(error);

      } finally {

        setLoading(false);

      }
    };

  const handleSearch =
    async (text: string) => {

      setSearch(text);

      if (!text.trim()) {
        loadEvents();
        return;
      }

      const data =
        await searchEvents(text);

      setEvents(data);
    };

  if (loading) {

    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <FlatList
      data={events}
      keyExtractor={(item: any) =>
        item.id.toString()
      }
      ListHeaderComponent={
        <View style={{ padding: 15 }}>

          {stats && (
            <>
              <Text>Total Eventos: {stats.events}</Text>

              <Text>
                Participantes: {stats.participants}
              </Text>

              <Text>
                Taxa de Presença: {stats.attendance_rate}%
              </Text>
            </>
          )}

          <TextInput
            placeholder="Pesquisar evento..."
            value={search}
            onChangeText={handleSearch}
            style={{
              borderWidth: 1,
              padding: 10,
              marginTop: 15,
              borderRadius: 8,
            }}
          />
        </View>
      }
      renderItem={({ item }: any) => (

        <TouchableOpacity
          onPress={() =>
            router.push(`/events/${item.id}`)
          }
          style={{
            padding: 15,
            borderBottomWidth: 1,
          }}
        >
          <Text
            style={{
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            {item.title}
          </Text>

          <Text>
            {item.location}
          </Text>

          <Text>
            {item.start_date}
          </Text>

          <Text>
            Estado: {item.status}
          </Text>

          <Text>
            Participantes: {item.participant_count}
          </Text>

        </TouchableOpacity>
      
      )}
    />
  );
}