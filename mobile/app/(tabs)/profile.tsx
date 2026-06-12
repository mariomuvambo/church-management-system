import {
  View,
  Text,
  Button,
} from "react-native";

import { router } from "expo-router";

import { logout }
  from "../../services/logout";

export default function ProfileScreen() {

  const handleLogout =
    async () => {

      await logout();

      router.replace("/login");
    };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >

      <Text>
        Perfil
      </Text>

      <Button
        title="Logout"
        onPress={handleLogout}
      />

    </View>
  );
}