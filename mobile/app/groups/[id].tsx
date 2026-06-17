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
  getGroup,
} from "../../services/groups";

export default function GroupDetailScreen() {

  const { id } =
    useLocalSearchParams();

  const [group, setGroup] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    loadGroup();

  }, []);

  const loadGroup = async () => {

    try {

      const data =
        await getGroup(
          Number(id)
        );

      setGroup(data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }
  };

  if (loading) {

    return (
      <ActivityIndicator
        size="large"
      />
    );
  }

  return (
    <View
      style={{
        padding: 20,
      }}
    >

      <Text
        style={{
          fontSize: 22,
          fontWeight: "bold",
        }}
      >
        {group.name}
      </Text>

      <Text>
        {group.description}
      </Text>

      <Text>
        Membros:
        {" "}
        {group.member_count}
      </Text>

      <Text>
        Estado:
        {" "}
        {group.active
          ? "Activo"
          : "Inactivo"}
      </Text>

    </View>
  );
}