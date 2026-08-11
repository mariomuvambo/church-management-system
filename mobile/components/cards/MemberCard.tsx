import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";

import Card from "./Card";

import Colors from "../../theme/colors";
import Typography from "../../theme/typography";
import Spacing from "../../theme/spacing";

type Props = {

    member: any;

};

export default function MemberCard({

    member,

}: Props) {

    return (

        <TouchableOpacity

            activeOpacity={0.8}

            style={{

                width: "100%",

            }}

            onPress={() =>

                router.push(`/members/${member.id}`)

            }

        >

            <Card style={styles.card}>

                <View style={styles.row}>

                    <View
                        style={{
                            flex: 1,
                            justifyContent: "center",
                        }}
                    >

                        <Text style={styles.name}>
                            {member.first_name} {member.last_name}
                        </Text>

                        <Text style={styles.label}>
                            Código
                        </Text>

                        <Text style={styles.value}>
                            {member.member_code}
                        </Text>

                        <Text style={styles.phone}>
                            📞 {member.phone}
                        </Text>

                    </View>

                    <Text style={styles.arrow}>›</Text>

                </View>

            </Card>

        </TouchableOpacity>

    );

}

const styles = StyleSheet.create({

    card: {

        marginBottom: Spacing.md,

    },

    row: {

        flexDirection: "row",

        alignItems: "center",

    },

    name: {

        fontSize: Typography.title,

        fontWeight: "700",

        color: Colors.gray900,

    },

    label: {

        marginTop: 10,

        color: Colors.gray500,

    },

    value: {

        marginTop: 3,

        color: Colors.gray700,

    },

    phone: {

        marginTop: 12,

        color: Colors.gray600,

    },

    arrow: {

        fontSize: 32,

        color: Colors.gray400,

    }

});