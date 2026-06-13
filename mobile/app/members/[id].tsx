import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
} from "react-native";

import {
  useEffect,
  useState,
} from "react";

import {
  useLocalSearchParams,
} from "expo-router";

import {
  getMember,
  getMemberSacraments,
} from "../../services/members";

export default function MemberDetailScreen() {

  const { id } =
    useLocalSearchParams();

  const [member, setMember] =
    useState<any>(null);

  const [sacraments, setSacraments] =
    useState<any[]>([]);

  useEffect(() => {

    loadData();

  }, []);

  const loadData =
    async () => {

      try {

        const memberData =
          await getMember(
            Number(id)
          );

        const sacramentData =
          await getMemberSacraments(
            Number(id)
          );

        setMember(memberData);

        setSacraments(
          sacramentData
        );

      } catch (error) {

        console.log(error);

      }
    };

  if (!member) {

    return (
      <ActivityIndicator
        size="large"
      />
    );
  }

  return (
    <ScrollView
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
        {member.first_name}
        {" "}
        {member.last_name}
      </Text>

      <Text>
        Código:
        {" "}
        {member.member_code}
      </Text>

      <Text>
        Telefone:
        {" "}
        {member.phone}
      </Text>

      <Text>
        Email:
        {" "}
        {member.email}
      </Text>

      <Text>
        Família:
        {" "}
        {member.family_name}
      </Text>

      <Text
        style={{
          marginTop: 25,
          fontSize: 18,
          fontWeight: "bold",
        }}
      >
        Sacramentos
      </Text>

      {sacraments.map(
        (item, index) => (

          <View
            key={index}
            style={{
              marginTop: 10,
              padding: 10,
              borderWidth: 1,
              borderColor: "#ddd",
              borderRadius: 8,
            }}
          >

            <Text>
              {item.sacrament_type}
            </Text>

            <Text>
              {item.date}
            </Text>

          </View>

        )
      )}

    </ScrollView>
  );
}