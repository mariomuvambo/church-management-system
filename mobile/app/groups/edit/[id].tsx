import {
  ActivityIndicator,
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
  useEffect,
  useState,
} from "react";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  deleteGroup,
  getGroup,
  updateGroup,
} from "../../../services/groups";

export default function EditGroupScreen() {
  const { id } =
    useLocalSearchParams();

  const groupId =
    Number(id);

  const [name, setName] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [active, setActive] =
    useState(true);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  useEffect(() => {
    if (id) {
      loadGroup();
    }
  }, [id]);

  const loadGroup = async () => {
    try {
      setLoading(true);

      const data =
        await getGroup(groupId);

      setName(data.name || "");
      setDescription(
        data.description || ""
      );
      setActive(
        data.active ?? true
      );
    } catch (error) {
      console.log(
        "Erro ao carregar grupo:",
        error
      );

      Alert.alert(
        "Erro",
        "Não foi possível carregar os dados do grupo.",
        [
          {
            text: "Voltar",
            onPress: () =>
              router.back(),
          },
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!name.trim()) {
      Alert.alert(
        "Campo obrigatório",
        "Digite o nome do grupo."
      );

      return;
    }

    try {
      setSaving(true);

      await updateGroup(
        groupId,
        {
          name: name.trim(),
          description:
            description.trim(),
          active,
        }
      );

      Alert.alert(
        "Sucesso",
        "Grupo actualizado com sucesso.",
        [
          {
            text: "OK",
            onPress: () =>
              router.replace(
                `/groups/${groupId}`
              ),
          },
        ]
      );
    } catch (error: any) {
      console.log(
        "Erro ao actualizar grupo:",
        error
      );

      const message =
        error?.response?.data?.name?.[0] ||
        "Não foi possível actualizar o grupo.";

      Alert.alert(
        "Erro",
        message
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Eliminar grupo",
      "Tem a certeza de que deseja eliminar este grupo? Esta acção não pode ser desfeita.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: confirmDelete,
        },
      ]
    );
  };

  const confirmDelete = async () => {
    try {
      setSaving(true);

      await deleteGroup(groupId);

      Alert.alert(
        "Grupo eliminado",
        "O grupo foi eliminado com sucesso.",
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
    } catch (error) {
      console.log(
        "Erro ao eliminar grupo:",
        error
      );

      Alert.alert(
        "Erro",
        "Não foi possível eliminar o grupo."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
        />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={
        styles.container
      }
    >
      <Text style={styles.title}>
        Editar grupo
      </Text>

      <Text style={styles.subtitle}>
        Actualize as informações da
        comunidade paroquial.
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>
          Nome do grupo *
        </Text>

        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nome do grupo"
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
        <View style={styles.switchText}>
          <Text style={styles.label}>
            Grupo activo
          </Text>

          <Text style={styles.helper}>
            Define se o grupo está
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
          saving &&
            styles.buttonDisabled,
        ]}
        onPress={handleUpdate}
        disabled={saving}
      >
        <Text style={styles.buttonText}>
          {saving
            ? "A guardar..."
            : "Guardar alterações"}
        </Text>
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

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={handleDelete}
        disabled={saving}
      >
        <Text style={styles.deleteText}>
          Eliminar grupo
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 50,
  },

  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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

  switchText: {
    flex: 1,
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

  deleteButton: {
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 10,
  },

  deleteText: {
    color: "#dc2626",
    fontSize: 15,
    fontWeight: "700",
  },
});