import {
  View,
  Text,
  ActivityIndicator,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  useLocalSearchParams,
} from "expo-router";

import {
  getEvent
} from "../../services/events";

export default function EventDetail() {

  const { id } =
    useLocalSearchParams();

  const [event, setEvent] =
    useState<any>(null);

  useEffect(() => {

    loadEvent();

  }, []);

  const loadEvent =
    async () => {

      try {

        const data =
          await getEvent(
            Number(id)
          );

        setEvent(data);

      } catch (error) {

        console.log(error);

      }
    };

  if (!event) {

    return (
      <ActivityIndicator size="large" />
    );
  }

  return (
  <View
    style={{
      flex: 1,
      padding: 20,
    }}
  >
    <Text
      style={{
        fontSize: 22,
        fontWeight: "bold",
      }}
    >
      {event.title}
    </Text>

    <Text>
      Local: {event.location}
    </Text>

    <Text>
      Organizador: {event.organizer}
    </Text>

    <Text>
      Estado: {event.status}
    </Text>

    <Text>
      Início: {event.start_date}
    </Text>

    <Text>
      Fim: {event.end_date}
    </Text>

    <Text
      style={{
        marginTop: 15,
      }}
    >
      {event.description}
    </Text>

    <Text
      style={{
        marginTop: 15,
      }}
    >
      Participantes:
      {event.participant_count}
    </Text>

  </View>
);


}