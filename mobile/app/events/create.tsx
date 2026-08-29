import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { useState } from "react";
import { router } from "expo-router";

import { createEvent } from "../../services/events";

export default function CreateEvent() {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("PLANNED");

  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert("Atenção", "Informe o título do evento.");
      return;
    }

    if (!startDate.trim()) {
      Alert.alert("Atenção", "Informe a data de início.");
      return;
    }

    try {
      setSaving(true);

      await createEvent({
        title: title.trim(),
        location: location.trim(),
        description: description.trim(),
        organizer: organizer.trim(),
        start_date: startDate.trim(),
        end_date: endDate.trim(),
        status,
      });

      Alert.alert(
        "Sucesso",
        "Evento criado com sucesso.",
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
        "Não foi possível criar o evento."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Novo Evento
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Título do evento"
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        style={styles.input}
        placeholder="Local"
        value={location}
        onChangeText={setLocation}
      />

      <TextInput
        style={styles.input}
        placeholder="Organizador"
        value={organizer}
        onChangeText={setOrganizer}
      />

      <TextInput
        style={styles.input}
        placeholder="Data de início"
        value={startDate}
        onChangeText={setStartDate}
      />

      <TextInput
        style={styles.input}
        placeholder="Data de fim"
        value={endDate}
        onChangeText={setEndDate}
      />

      <TextInput
        style={styles.input}
        placeholder="Estado"
        value={status}
        onChangeText={setStatus}
      />

      <TextInput
        style={[
          styles.input,
          styles.description,
        ]}
        placeholder="Descrição"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleCreate}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            Criar evento
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => router.back()}
        disabled={saving}
      >
        <Text style={styles.cancelText}>
          Cancelar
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

  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 25,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },

  description: {
    height: 120,
    textAlignVertical: "top",
  },

  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  cancelButton: {
    padding: 15,
    alignItems: "center",
  },

  cancelText: {
    color: "#555",
    fontSize: 16,
  },
});