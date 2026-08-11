import React from "react";
import { TouchableOpacity, Text, View, StyleSheet } from "react-native";
import { router } from "expo-router";
import Card from "./Card";
import InfoRow from "../common/InfoRow";
import StatusBadge from "../common/StatusBadge";

type Props = {

    event: any;

};

export default function EventCard({

    event,

}: Props) {

    return (

        <TouchableOpacity

            onPress={() =>

                router.push(`/events/${event.id}`)

            }

        >

            <Card>

                <View style={styles.row}>

                    <View style={{ flex: 1 }}>

                        <Text style={styles.title}>

                            {event.title}

                        </Text>

                        <InfoRow

                            icon="location"

                            text={event.location}

                        />

                        <InfoRow

                            icon="calendar"

                            text={event.start_date}

                        />

                        <InfoRow

                            icon="people"

                            text={`${event.participant_count} participantes`}

                        />

                        <StatusBadge

                            status={event.status}

                        />

                    </View>

                    <Text style={styles.arrow}>

                        ›

                    </Text>

                </View>

            </Card>





        </TouchableOpacity>

    );

}

const styles = StyleSheet.create({

    row: { flexDirection: "row" },

    title: {

        fontWeight: "700",

        fontSize: 17,

    },

    arrow: {

        fontSize: 30,

    }

});