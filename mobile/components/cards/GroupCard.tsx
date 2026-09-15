import { router } from "expo-router";

import {
    View,
    Text,
} from "react-native";

import Card from "./Card";

import InfoRow from "../common/InfoRow";
import StatusBadge from "../common/StatusBadge";

type Props = {
    group: any;
};

export default function GroupCard({
    group,
}: Props) {
    return (
        <Card
            onPress={() =>
                router.push(`/groups/${group.id}`)
            }
        >

            <Text
                style={{
                    fontSize: 18,
                    fontWeight: "700",
                    marginBottom: 12,
                }}
            >
                {group.name}
            </Text>

          <InfoRow
                icon="people"
                text={`${group.member_count} membros`}
                color="#2563eb"
                />

                <StatusBadge
                status={group.active ? "Activo" : "Inactivo"}
                />

        </Card>
    );
}