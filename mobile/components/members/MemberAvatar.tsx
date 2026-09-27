import { View, Text, StyleSheet } from "react-native";
import Colors from "../../theme/colors";
import { initials } from "../../utils/format";

// Tons sóbrios inspirados nos vitrais; cada membro fica sempre com a mesma cor.
const PALETTE = ["#4A0E1C", "#3F5FA8", "#A8832F", "#5B3A6E", "#2F6B4F", "#8E2B4A"];

type Props = {
    id: number;
    firstName?: string;
    lastName?: string;
    size?: number;
    ring?: boolean;
};

export default function MemberAvatar({
    id,
    firstName,
    lastName,
    size = 48,
    ring = false,
}: Props) {
    const bg = PALETTE[id % PALETTE.length];

    return (
        <View
            style={[
                styles.base,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: bg,
                },
                ring && {
                    borderWidth: Math.max(2, size / 28),
                    borderColor: Colors.gold,
                },
            ]}
            accessibilityElementsHidden
            importantForAccessibility="no"
        >
            <Text style={[styles.text, { fontSize: size * 0.38 }]}>
                {initials(firstName, lastName)}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    base: {
        alignItems: "center",
        justifyContent: "center",
    },
    text: {
        color: Colors.ivory,
        fontWeight: "700",
        letterSpacing: 0.5,
    },
});
