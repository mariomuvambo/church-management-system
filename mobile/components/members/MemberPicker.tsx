import { useEffect, useRef, useState } from "react";
import {
    View,
    Text,
    TextInput,
    Pressable,
    FlatList,
    Modal,
    ActivityIndicator,
    StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import MemberAvatar from "./MemberAvatar";
import { getMembers, searchMembers } from "../../services/members";
import Colors from "../../theme/colors";
import type { Member } from "../../types/members";

export type PickedMember = { id: number; full_name: string; member_code: string };

type Props = {
    value: PickedMember | null;
    onChange: (m: PickedMember) => void;
    hasError?: boolean;
    placeholder?: string;
};

const MAX = 20;

// Campo que abre uma lista de membros ativos com pesquisa.
// Reutilizável: sacramentos, grupos, contribuições…
export default function MemberPicker({ value, onChange, hasError, placeholder = "Escolher membro" }: Props) {
    const insets = useSafeAreaInsets();
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [results, setResults] = useState<Member[]>([]);
    const [loading, setLoading] = useState(false);
    const requestId = useRef(0);

    useEffect(() => {
        if (!open) return;
        const id = ++requestId.current;
        setLoading(true);
        const timer = setTimeout(async () => {
            try {
                const term = search.trim();
                const data = term ? await searchMembers(term) : await getMembers();
                if (id === requestId.current) setResults(data.filter((m) => m.active).slice(0, MAX));
            } catch {
                if (id === requestId.current) setResults([]);
            } finally {
                if (id === requestId.current) setLoading(false);
            }
        }, search ? 350 : 0);
        return () => clearTimeout(timer);
    }, [search, open]);

    const pick = (m: Member) => {
        onChange({ id: m.id, full_name: m.full_name, member_code: m.member_code });
        setOpen(false);
        setSearch("");
    };

    return (
        <>
            <Pressable
                onPress={() => setOpen(true)}
                style={[styles.field, hasError && styles.fieldError]}
                accessibilityRole="button"
                accessibilityLabel={value ? `Membro: ${value.full_name}. Toque para trocar` : placeholder}
            >
                {value ? (
                    <>
                        <MemberAvatar id={value.id} firstName={value.full_name} lastName={value.full_name.split(" ").pop()} size={38} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.name} numberOfLines={1}>{value.full_name}</Text>
                            <Text style={styles.code}>{value.member_code}</Text>
                        </View>
                        <Text style={styles.change}>Trocar</Text>
                    </>
                ) : (
                    <>
                        <Ionicons name="person-add-outline" size={20} color={Colors.muted} />
                        <Text style={[styles.placeholder, { flex: 1 }]}>{placeholder}</Text>
                        <Ionicons name="chevron-down" size={18} color={Colors.muted} />
                    </>
                )}
            </Pressable>

            <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
                <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Fechar" />
                <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
                    <View style={styles.handle} />
                    <View style={styles.sheetHeader}>
                        <Text style={styles.sheetTitle}>Escolher membro</Text>
                        <Pressable onPress={() => setOpen(false)} hitSlop={10} accessibilityLabel="Fechar">
                            <Ionicons name="close" size={24} color={Colors.muted} />
                        </Pressable>
                    </View>

                    <View style={styles.search}>
                        <Ionicons name="search-outline" size={20} color={Colors.muted} />
                        <TextInput
                            value={search}
                            onChangeText={setSearch}
                            placeholder="Nome, código ou telefone"
                            placeholderTextColor="#B5A898"
                            style={styles.searchInput}
                            autoFocus
                            autoCorrect={false}
                        />
                        {loading ? <ActivityIndicator size="small" color={Colors.gold} /> : null}
                    </View>

                    <FlatList
                        data={results}
                        keyExtractor={(m) => String(m.id)}
                        keyboardShouldPersistTaps="handled"
                        style={{ maxHeight: 420 }}
                        ListEmptyComponent={
                            !loading ? (
                                <Text style={styles.empty}>
                                    {search.trim() ? "Nenhum membro ativo encontrado." : "Ainda não há membros ativos."}
                                </Text>
                            ) : null
                        }
                        renderItem={({ item }) => {
                            const selected = value?.id === item.id;
                            return (
                                <Pressable
                                    onPress={() => pick(item)}
                                    style={({ pressed }) => [styles.row, (pressed || selected) && styles.rowActive]}
                                >
                                    <MemberAvatar id={item.id} firstName={item.first_name} lastName={item.last_name} size={40} />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.name} numberOfLines={1}>{item.full_name}</Text>
                                        <Text style={styles.code}>
                                            {item.member_code}
                                            {item.phone ? ` · ${item.phone}` : ""}
                                        </Text>
                                    </View>
                                    {selected && <Ionicons name="checkmark-circle" size={22} color={Colors.wine} />}
                                </Pressable>
                            );
                        }}
                    />
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    field: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: 56,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: "#FFFEFB",
    },
    fieldError: { borderColor: Colors.error },
    name: { fontSize: 15, fontWeight: "700", color: Colors.ink },
    code: { fontSize: 13, color: Colors.muted, marginTop: 1 },
    change: { fontSize: 14, fontWeight: "700", color: Colors.goldDark },
    placeholder: { fontSize: 16, color: "#B5A898" },

    backdrop: { flex: 1, backgroundColor: "rgba(30,16,48,0.45)" },
    sheet: {
        backgroundColor: Colors.ivory,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 20,
        paddingTop: 10,
        width: "100%",
        maxWidth: 620,
        alignSelf: "center",
    },
    handle: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: Colors.line, marginBottom: 12 },
    sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
    sheetTitle: { fontSize: 20, fontWeight: "700", color: Colors.ink },
    search: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        height: 50,
        paddingHorizontal: 14,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: Colors.white,
        marginBottom: 10,
    },
    searchInput: { flex: 1, height: "100%", fontSize: 16, color: Colors.ink },
    row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: 14 },
    rowActive: { backgroundColor: Colors.white },
    empty: { textAlign: "center", color: Colors.muted, paddingVertical: 32, fontSize: 15 },
});
