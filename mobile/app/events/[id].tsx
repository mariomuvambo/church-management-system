import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from "react-native";

import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";

import {
  getEvent,
  deleteEvent,
} from "../../services/events";

import {
  getEventParticipants,
  updateEventParticipant,
  deleteEventParticipant,
} from "../../services/eventParticipants";


export default function EventDetail() {
  const { id } = useLocalSearchParams();

  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [participants, setParticipants] =
    useState<any[]>([]);

  useEffect(() => {
    loadEvent();
  }, [id]);

  const toggleAttendance = async (
  participant: any
) => {
  try {
    const updated = await updateEventParticipant(
      participant.id,
      {
        attended: !participant.attended,
      }
    );

    setParticipants((current) =>
      current.map((item) =>
        item.id === updated.id
          ? updated
          : item
      )
    );

  } catch (error) {
    console.log(error);

    Alert.alert(
      "Erro",
      "Não foi possível atualizar a presença."
    );
  }
};

const removeParticipant = (
  participant: any
) => {
  Alert.alert(
    "Remover participante",
    `Deseja remover ${participant.member_name} deste evento?`,
    [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Remover",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteEventParticipant(
              participant.id
            );

            setParticipants((current) =>
              current.filter(
                (item) =>
                  item.id !== participant.id
              )
            );

          } catch (error) {
            console.log(error);

            Alert.alert(
              "Erro",
              "Não foi possível remover o participante."
            );
          }
        },
      },
    ]
  );
};



  const loadEvent = async () => {
    try {
      setLoading(true);

      const data = await getEvent(Number(id));

      const participantData =
        await getEventParticipants(Number(id));

      setEvent(data);
      setParticipants(participantData);

    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.loading}>
        <Text>Evento não encontrado.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        {event.title}
      </Text>

      <Text style={styles.info}>
        📍 Local: {event.location}
      </Text>

      <Text style={styles.info}>
        👤 Organizador: {event.organizer}
      </Text>

      <Text style={styles.info}>
        📌 Estado: {event.status}
      </Text>

      <Text style={styles.info}>
        📅 Início: {event.start_date}
      </Text>

      <Text style={styles.info}>
        📅 Fim: {event.end_date}
      </Text>

      <Text style={styles.description}>
        {event.description}
      </Text>

      <Text style={styles.participants}>
        👥 Participantes: {event.participant_count}
      </Text>

      <Text
        style={{
          fontSize: 18,
          fontWeight: "700",
          marginTop: 25,
          marginBottom: 10,
        }}
      >
        Lista de participantes
      </Text>

      {participants.length === 0 ? (
        <Text>
          Nenhum participante inscrito.
        </Text>
      ) : (
       
        participants.map((participant) => (
  <View
    key={participant.id}
    style={styles.participantCard}
  >

    <View style={styles.participantInfo}>

      <Text style={styles.participantName}>
        {participant.member_name}
      </Text>

      <Text style={styles.participantStatus}>
        {participant.attended
          ? "✅ Presente"
          : "⏳ Não confirmado"}
      </Text>

    </View>

    <View style={styles.participantActions}>

      <TouchableOpacity
        onPress={() =>
          toggleAttendance(participant)
        }
        style={
          participant.attended
            ? styles.absentButton
            : styles.presentButton
        }
      >

        <Text style={styles.actionText}>
          {participant.attended
            ? "Marcar ausência"
            : "Marcar presença"}
        </Text>

      </TouchableOpacity>

      <TouchableOpacity
        onPress={() =>
          removeParticipant(participant)
        }
        style={styles.removeButton}
      >

        <Text style={styles.removeText}>
          Remover
        </Text>

      </TouchableOpacity>

    </View>

  </View>
))
      )}


      <TouchableOpacity
        onPress={() =>
          router.push(`/events/participants/${id}`)
        }
        style={{
          marginTop: 15,
          padding: 15,
          backgroundColor: "#16a34a",
          borderRadius: 8,
        }}
      >
        <Text
          style={{
            color: "#fff",
            textAlign: "center",
            fontWeight: "bold",
            fontSize: 16,
          }}
        >
          + Adicionar participante
        </Text>
      </TouchableOpacity>


      <TouchableOpacity
        onPress={() => router.push(`/events/edit/${id}`)}
        style={{
          marginTop: 20,
          padding: 15,
          backgroundColor: "#2563eb",
        }}
      >
        <Text
          style={{
            color: "#fff",
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          Editar Evento
        </Text>
      </TouchableOpacity>



      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => {
          Alert.alert(
            "Eliminar evento",
            "Tem certeza que deseja eliminar este evento?",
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
                    await deleteEvent(event.id);

                    router.back();
                  } catch (error) {
                    console.log(error);

                    Alert.alert(
                      "Erro",
                      "Não foi possível eliminar o evento."
                    );
                  }
                },
              },
            ]
          );
        }}
      >
        <Text style={styles.buttonText}>
          🗑️ Eliminar evento
        </Text>
      </TouchableOpacity>

    </View>
  );

  
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
  },

  info: {
    fontSize: 16,
    marginBottom: 10,
  },

  description: {
    fontSize: 16,
    marginTop: 20,
    lineHeight: 24,
  },

  participants: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 20,
  },
  editButton: {
    marginTop: 25,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "#2563eb",
  },

  deleteButton: {
    marginTop: 10,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "#dc2626",
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  participantCard: {
  padding: 15,
  marginBottom: 10,
  borderRadius: 10,
  backgroundColor: "#f3f4f6",
},

participantInfo: {
  marginBottom: 12,
},

participantName: {
  fontSize: 16,
  fontWeight: "700",
},

participantStatus: {
  marginTop: 5,
  fontSize: 14,
  color: "#6b7280",
},

participantActions: {
  flexDirection: "row",
  gap: 8,
},

presentButton: {
  flex: 1,
  padding: 10,
  borderRadius: 8,
  backgroundColor: "#16a34a",
},

absentButton: {
  flex: 1,
  padding: 10,
  borderRadius: 8,
  backgroundColor: "#6b7280",
},

removeButton: {
  padding: 10,
  borderRadius: 8,
  backgroundColor: "#dc2626",
},

actionText: {
  color: "#fff",
  textAlign: "center",
  fontWeight: "600",
},

removeText: {
  color: "#fff",
  textAlign: "center",
  fontWeight: "600",
},
});