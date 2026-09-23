import { memo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import MemberAvatar from "../members/MemberAvatar";
import Colors from "../../theme/colors";
import type { Member } from "../../types/members";

type Props = {
    member: Member;
    onPress?: () => void;
};

function MemberCard({ member, onPress }: Props) {
    const open = onPress ?? (() => router.push(`/members/${member.id}`));

    return (
        <Pressable
            onPress={open}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${member.full_name}, código ${member.member_code}${
                member.active ? "" : ", inativo"
            }`}
        >
            <MemberAvatar
                id={member.id}
                firstName={member.first_name}
                lastName={member.last_name}
            />

            <View style={styles.body}>
                <Text style={styles.name} numberOfLines={1}>
                    {member.full_name}
                </Text>

                <View style={styles.metaRow}>
                    <View style={styles.codeBadge}>
                        <Text style={styles.codeText}>{member.member_code}</Text>
                    </View>

                    {member.phone ? (
                        <View style={styles.phone}>
                            <Ionicons name="call-outline" size={13} color={Colors.muted} />
                            <Text style={styles.phoneText} numberOfLines={1}>
                                {member.phone}
                            </Text>
                        </View>
                    ) : null}
                </View>

                {member.family_name ? (
                    <Text style={styles.family} numberOfLines={1}>
                        Família {member.family_name}
                    </Text>
                ) : null}
            </View>

            <View style={styles.right}>
                {!member.active && (
                    <View style={styles.inactive}>
                        <Text style={styles.inactiveText}>Inativo</Text>
                    </View>
                )}
                <Ionicons name="chevron-forward" size={20} color="#B5A898" />
            </View>
        </Pressable>
    );
}

export default memo(MemberCard);

const styles = StyleSheet.create({
    card: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 14,
        marginBottom: 12,
        borderRadius: 18,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    pressed: {
        backgroundColor: "#FFFDF8",
        borderColor: Colors.gold,
    },
    body: {
        flex: 1,
        minWidth: 0,
    },
    name: {
        fontSize: 16,
        fontWeight: "700",
        color: Colors.ink,
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginTop: 6,
    },
    codeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        backgroundColor: "rgba(201,162,74,0.16)",
    },
    codeText: {
        fontSize: 12,
        fontWeight: "700",
        color: Colors.goldDark,
        letterSpacing: 0.4,
    },
    phone: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flexShrink: 1,
    },
    phoneText: {
        fontSize: 13,
        color: Colors.muted,
    },
    family: {
        marginTop: 4,
        fontSize: 13,
        color: Colors.muted,
    },
    right: {
        alignItems: "flex-end",
        gap: 6,
    },
    inactive: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        backgroundColor: "#F1ECE4",
    },
    inactiveText: {
        fontSize: 11,
        fontWeight: "600",
        color: Colors.muted,
    },
});
