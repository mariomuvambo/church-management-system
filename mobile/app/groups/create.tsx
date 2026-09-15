import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  useState,
} from "react";

import {
  router,
} from "expo-router";

import {
  createGroup,
} from "../../services/groups";

export default function CreateGroupScreen() {
  const [name, setName] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [active, setActive] =
    useState(true);

  const [loading, setLoading] =
    useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert(
        "Campo obrigatório",
        "Digite o nome do grupo."
      );

      return;
    }

    try {
      setLoading(true);

      await createGroup({
        name: name.trim(),
        description:
          description.trim(),
        active,
      });

      Alert.alert(
        "Sucesso",
        "Grupo criado com sucesso.",
        [
          {
            text: "OK",
            onPress: () =>
              router.replace(
                "/(tabs)/groups"
              ),
          },
        ]
      );
    } catch (error: any) {
      console.log(
        "Erro ao criar grupo:",
        error
      );

      const message =
        error?.response?.data?.name?.[0] ||
        "Não foi possível criar o grupo.";

      Alert.alert(
        "Erro",
        message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={
        styles.container
      }
    >
      <Text style={styles.title}>
        Criar grupo
      </Text>

      <Text style={styles.subtitle}>
        Cadastre uma nova comunidade
        paroquial.
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>
          Nome do grupo *
        </Text>

        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ex.: Jovens"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>
          Descrição
        </Text>

        <TextInput
          value={description}
          onChangeText={
            setDescription
          }
          placeholder="Descrição do grupo"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          style={[
            styles.input,
            styles.textArea,
          ]}
        />
      </View>

      <View style={styles.switchRow}>
        <View>
          <Text style={styles.label}>
            Grupo activo
          </Text>

          <Text style={styles.helper}>
            Defina se o grupo está
            actualmente activo.
          </Text>
        </View>

        <Switch
          value={active}
          onValueChange={setActive}
        />
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          loading &&
            styles.buttonDisabled,
        ]}
        onPress={handleCreate}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading
            ? "A criar..."
            : "Criar grupo"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => router.back()}
        disabled={loading}
      >
        <Text style={styles.cancelText}>
          Cancelar
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 15,
    color: "#6b7280",
    marginBottom: 28,
  },

  field: {
    marginBottom: 20,
  },

  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
  },

  helper: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 3,
    maxWidth: 250,
  },

  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#ffffff",
  },

  textArea: {
    minHeight: 110,
  },

  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 30,
  },

  button: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },

  cancelButton: {
    alignItems: "center",
    paddingVertical: 16,
  },

  cancelText: {
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "600",
  },
});