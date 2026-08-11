import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Colors from "../../theme/colors";
import Typography from "../../theme/typography";
import Spacing from "../../theme/spacing";

type Props = {

    icon: keyof typeof Ionicons.glyphMap;

    text: string;

    color?: string;

};

export default function InfoRow({

    icon,

    text,

    color = Colors.primary,

}: Props) {

    return (

        <View style={styles.container}>

            <Ionicons

                name={icon}

                size={16}

                color={color}

            />

            <Text style={styles.text}>

                {text}

            </Text>

        </View>

    );

}

const styles = StyleSheet.create({

    container:{

        flexDirection:"row",

        alignItems:"center",

        marginTop:Spacing.sm,

    },

    text:{

        marginLeft:Spacing.sm,

        color:Colors.gray600,

        fontSize:Typography.body,

    }

});