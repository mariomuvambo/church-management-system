import { View, Text, StyleSheet } from "react-native";

export default function BalanceCard({

    balance

}: any) {

    const positive = balance >= 0;

    return (

        <View

            style={[

                styles.card,

                {
                    backgroundColor:
                        positive
                            ?
                            "#dcfce7"
                            :
                            "#fee2e2"
                }

            ]}

        >

            <Text style={styles.title}>
                Saldo
            </Text>

            <Text

                style={[

                    styles.value,

                    {
                        color:
                            positive
                                ?
                                "#15803d"
                                :
                                "#dc2626"
                    }

                ]}

            >

                {balance} MT

            </Text>

        </View>

    );

}

const styles = StyleSheet.create({

    card: {
        padding: 18,
        borderRadius: 18,
        marginVertical: 20,
    },

    title: {
        fontSize: 15,
        color: "#64748b",
    },

    value: {
        fontWeight: "bold",
        fontSize: 24,
        marginTop: 8,
    }

});