import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import {
  useLocalSearchParams,
  router,
} from "expo-router";

import {
  getEvent,
  updateEvent,
} from "../../../services/events";

export default function EditEvent() {
  const { id } = useLocalSearchParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("PLANNED");

  useEffect(() => {
    loadEvent();
  }, []);

  const loadEvent = async () => {
    try {
      const data = await getEvent(Number(id));

      setTitle(data.title);
      setDescription(data.description || "");
      setLocation(data.location);
      setOrganizer(data.organizer || "");
      setStartDate(data.start_date);
      setEndDate(data.end_date);
      setStatus(data.status);
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possível carregar o evento.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setSaving(true);

      await updateEvent(Number(id), {
        title,
        description,
        location,
        organizer,
        start_date: startDate,
        end_date: endDate,
        status,
      });

      Alert.alert(
        "Sucesso",
        "Evento atualizado com sucesso.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.log(error);
      Alert.alert(
        "Erro",
        "Não foi possível atualizar o evento."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        style={{ flex: 1 }}
      />
    );
  }

  return (
    <View
      style={{
        flex: 1,
        padding: 20,
      }}
    >
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>
        Editar Evento
      </Text>

      <TextInput
        placeholder="Título"
        value={title}
        onChangeText={setTitle}
        style={{
          borderWidth: 1,
          marginTop: 20,
          padding: 12,
        }}
      />

      <TextInput
        placeholder="Descrição"
        value={description}
        onChangeText={setDescription}
        multiline
        style={{
          borderWidth: 1,
          marginTop: 10,
          padding: 12,
          minHeight: 100,
        }}
      />

      <TextInput
        placeholder="Local"
        value={location}
        onChangeText={setLocation}
        style={{
          borderWidth: 1,
          marginTop: 10,
          padding: 12,
        }}
      />

      <TextInput
        placeholder="Organizador"
        value={organizer}
        onChangeText={setOrganizer}
        style={{
          borderWidth: 1,
          marginTop: 10,
          padding: 12,
        }}
      />

      <TextInput
        placeholder="Data de início"
        value={startDate}
        onChangeText={setStartDate}
        style={{
          borderWidth: 1,
          marginTop: 10,
          padding: 12,
        }}
      />

      <TextInput
        placeholder="Data de fim"
        value={endDate}
        onChangeText={setEndDate}
        style={{
          borderWidth: 1,
          marginTop: 10,
          padding: 12,
        }}
      />

      <TextInput
        placeholder="Estado"
        value={status}
        onChangeText={setStatus}
        style={{
          borderWidth: 1,
          marginTop: 10,
          padding: 12,
        }}
      />

      <TouchableOpacity
        onPress={handleUpdate}
        disabled={saving}
        style={{
          marginTop: 20,
          padding: 15,
          backgroundColor: "#2563eb",
        }}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text
            style={{
              color: "#fff",
              textAlign: "center",
              fontWeight: "bold",
            }}
          >
            Guardar alterações
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}