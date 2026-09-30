import { useCallback, useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    Pressable,
    Modal,
    Switch,
    Alert,
    ActivityIndicator,
    RefreshControl,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
} from "react-native";
import { Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHero from "../../components/layout/ScreenHero";
import { apiErrors, Field, FormBanner, FormInput, SubmitButton } from "../../components/forms/FormKit";
import {
    createContributionCategory,
    deleteContributionCategory,
    getContributionCategories,
    updateContributionCategory,
} from "../../services/contributions";
import {
    createExpenseCategory,
    deleteExpenseCategory,
    getExpenseCategories,
    updateExpenseCategory,
} from "../../services/finance";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canDeleteFinance, canSeeFinance } from "../../utils/permissions";
import Colors from "../../theme/colors";

type Kind = "contribution" | "expense";
type Category = { id: number; name: string; description: string | null; active: boolean };
type Input = { name: string; description?: string | null; active?: boolean };

// As duas listas funcionam da mesma forma; muda só o serviço
const API: Record<Kind, {
    list: () => Promise<Category[]>;
    create: (d: Input) => Promise<Category>;
    update: (id: number, d: Partial<Input>) => Promise<Category>;
    remove: (id: number) => Promise<void>;
    examples: string;
}> = {
    contribution: {
        list: () => getContributionCategories(false),
        create: createContributionCategory,
        update: updateContributionCategory,
        remove: deleteContributionCategory,
        examples: "Dízimo, Ofertório, Campanha da Quaresma…",
    },
    expense: {
        list: getExpenseCategories,
        create: createExpenseCategory,
        update: updateExpenseCategory,
        remove: deleteExpenseCategory,
        examples: "Energia e água, Manutenção, Liturgia…",
    },
};

// ?tipo=expense abre logo o separador das despesas
export default function CategoriesScreen() {
    const params = useLocalSearchParams<{ tipo?: string }>();
    const insets = useSafeAreaInsets();
    const { user, loading: userLoading } = useCurrentUser();
    const finance = canSeeFinance(user?.role);
    const canDelete = canDeleteFinance(user?.role);

    const [kind, setKind] = useState<Kind>(params.tipo === "expense" ? "expense" : "contribution");
    const [items, setItems] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Formulário (criar ou editar)
    const [editing, setEditing] = useState<Category | "new" | null>(null);

    const load = useCallback(async () => {
        if (!finance) return setLoading(false);
        try {
            const list = await API[kind].list();
            setItems([...list].sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name)));
            setError(null);
        } catch {
            setError("Não foi possível carregar as categorias.");
        } finally {
            setLoading(false);
        }
    }, [finance, kind]);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const toggleActive = async (c: Category) => {
        // Atualiza logo no ecrã; se o servidor recusar, volta atrás
        setItems((list) => list.map((x) => (x.id === c.id ? { ...x, active: !c.active } : x)));
        try {
            await API[kind].update(c.id, { active: !c.active });
        } catch {
            setItems((list) => list.map((x) => (x.id === c.id ? { ...x, active: c.active } : x)));
            Alert.alert("Não foi possível", "Tente de novo daqui a pouco.");
        }
    };

    const remove = (c: Category) => {
        Alert.alert(
            "Apagar categoria?",
            `"${c.name}" vai ser apagada. Se já foi usada em algum registo, o sistema não deixa: nesse caso, desative-a.`,
            [
                { text: "Voltar", style: "cancel" },
                {
                    text: "Apagar",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await API[kind].remove(c.id);
                            setItems((list) => list.filter((x) => x.id !== c.id));
                        } catch (err: any) {
                            Alert.alert("Não foi apagada", err?.response?.data?.detail ?? "Tente de novo.");
                        }
                    },
                },
            ]
        );
    };

    if (!userLoading && !finance) {
        return (
            <View style={styles.screen}>
                <Stack.Screen options={{ headerShown: false }} />
                <ScreenHero title="Categorias" back showBell={false} />
                <View style={styles.center}>
                    <Ionicons name="lock-closed-outline" size={40} color={Colors.muted} />
                    <Text style={styles.muted}>A gestão das categorias é reservada à tesouraria.</Text>
                </View>
            </View>
        );
    }

    const activeCount = items.filter((c) => c.active).length;

    return (
        <View style={styles.screen}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHero title="Categorias" subtitle="Para organizar receitas e despesas" back showBell={false} />

            <FlatList
                data={loading ? [] : items}
                keyExtractor={(c) => String(c.id)}
                contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 110 }]}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={Colors.gold} colors={[Colors.wine]} />}
                ListHeaderComponent={
                    <View>
                        <View style={styles.segmented}>
                            {(["contribution", "expense"] as Kind[]).map((k) => {
                                const sel = kind === k;
                                return (
                                    <Pressable
                                        key={k}
                                        onPress={() => { if (k !== kind) { setLoading(true); setKind(k); } }}
                                        style={[styles.segment, sel && styles.segmentOn]}
                                        accessibilityRole="tab"
                                        accessibilityState={{ selected: sel }}
                                    >
                                        <Ionicons name={k === "contribution" ? "arrow-down" : "arrow-up"} size={16} color={sel ? Colors.ivory : Colors.muted} />
                                        <Text style={[styles.segmentText, sel && styles.segmentTextOn]}>
                                            {k === "contribution" ? "Contribuições" : "Despesas"}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>

                        {!loading && items.length > 0 ? (
                            <Text style={styles.summary}>
                                {activeCount} {activeCount === 1 ? "ativa" : "ativas"}
                                {items.length > activeCount ? ` · ${items.length - activeCount} inativa(s), escondida(s) dos formulários` : ""}
                            </Text>
                        ) : null}

                        {error ? (
                            <View style={styles.errorBox}>
                                <Ionicons name="cloud-offline-outline" size={18} color={Colors.error} />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        ) : null}
                    </View>
                }
                renderItem={({ item: c }) => (
                    <View style={[styles.card, !c.active && { opacity: 0.6 }]}>
                        <Pressable style={{ flex: 1 }} onPress={() => setEditing(c)} accessibilityRole="button" accessibilityLabel={`Editar ${c.name}`}>
                            <Text style={styles.name}>{c.name}</Text>
                            {c.description ? <Text style={styles.description} numberOfLines={2}>{c.description}</Text> : null}
                            <Text style={styles.editHint}>Tocar para editar</Text>
                        </Pressable>
                        <View style={styles.side}>
                            <Switch
                                value={c.active}
                                onValueChange={() => toggleActive(c)}
                                trackColor={{ false: Colors.line, true: Colors.gold }}
                                thumbColor={c.active ? Colors.wine : "#f4f3f4"}
                                accessibilityLabel={`${c.name} ${c.active ? "ativa" : "inativa"}`}
                            />
                            {canDelete && (
                                <Pressable onPress={() => remove(c)} hitSlop={8} accessibilityLabel={`Apagar ${c.name}`}>
                                    <Ionicons name="trash-outline" size={20} color="#B5A898" />
                                </Pressable>
                            )}
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    loading ? (
                        <ActivityIndicator style={{ marginTop: 40 }} size="large" color={Colors.wine} />
                    ) : (
                        <View style={styles.empty}>
                            <Ionicons name="pricetags-outline" size={36} color={Colors.goldDark} />
                            <Text style={styles.emptyTitle}>Ainda não há categorias</Text>
                            <Text style={styles.muted}>Crie as primeiras, por exemplo: {API[kind].examples}</Text>
                        </View>
                    )
                }
            />

            <Pressable
                onPress={() => setEditing("new")}
                style={({ pressed }) => [styles.fab, { bottom: insets.bottom + 20 }, pressed && { transform: [{ scale: 0.96 }] }]}
                accessibilityRole="button"
                accessibilityLabel="Nova categoria"
            >
                <Ionicons name="add" size={22} color={Colors.ivory} />
                <Text style={styles.fabText}>Nova categoria</Text>
            </Pressable>

            <CategoryModal
                visible={editing !== null}
                kind={kind}
                initial={editing === "new" ? null : editing}
                onClose={() => setEditing(null)}
                onSaved={(saved) => {
                    setItems((list) => {
                        const exists = list.some((x) => x.id === saved.id);
                        const next = exists ? list.map((x) => (x.id === saved.id ? saved : x)) : [...list, saved];
                        return next.sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name));
                    });
                    setEditing(null);
                }}
            />
        </View>
    );
}

function CategoryModal({
    visible,
    kind,
    initial,
    onClose,
    onSaved,
}: {
    visible: boolean;
    kind: Kind;
    initial: Category | null;
    onClose: () => void;
    onSaved: (c: Category) => void;
}) {
    const insets = useSafeAreaInsets();
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [errors, setErrors] = useState<Partial<Record<"name" | "description" | "general", string>>>({});
    const [saving, setSaving] = useState(false);

    // Preenche ao abrir
    useEffect(() => {
        if (visible) {
            setName(initial?.name ?? "");
            setDescription(initial?.description ?? "");
            setErrors({});
        }
    }, [visible, initial]);

    const save = async () => {
        if (!name.trim()) return setErrors({ name: "Escreva o nome da categoria." });
        setSaving(true);
        try {
            const data = { name: name.trim(), description: description.trim() || null };
            const saved = initial ? await API[kind].update(initial.id, data) : await API[kind].create({ ...data, active: true });
            onSaved(saved);
        } catch (err) {
            setErrors(apiErrors(err, ["name", "description"]));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.backdrop}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fechar" />
                <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
                    <View style={styles.handle} />
                    <Text style={styles.sheetTitle}>
                        {initial ? "Editar categoria" : kind === "contribution" ? "Nova categoria de contribuição" : "Nova categoria de despesa"}
                    </Text>

                    <FormBanner message={errors.general} />

                    <View style={{ gap: 14, marginTop: 14 }}>
                        <Field label="Nome" required error={errors.name}>
                            <FormInput
                                icon="pricetag-outline"
                                value={name}
                                onChangeText={(t) => { setName(t); if (errors.name) setErrors((e) => ({ ...e, name: undefined })); }}
                                placeholder={kind === "contribution" ? "Ex.: Dízimo" : "Ex.: Energia e água"}
                                autoFocus
                                hasError={!!errors.name}
                            />
                        </Field>
                        <Field label="Descrição" hint="opcional" error={errors.description}>
                            <FormInput
                                value={description}
                                onChangeText={setDescription}
                                placeholder="Para que serve esta categoria"
                                multiline
                                style={{ minHeight: 60 }}
                            />
                        </Field>
                    </View>

                    <SubmitButton label={initial ? "Guardar" : "Criar categoria"} onPress={save} loading={saving} />
                    <Pressable onPress={onClose} style={styles.cancel}>
                        <Text style={styles.cancelText}>Cancelar</Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.ivory },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
    muted: { fontSize: 14, color: Colors.muted, textAlign: "center", maxWidth: 300, lineHeight: 20 },
    content: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: 20, paddingTop: 16, flexGrow: 1 },

    segmented: { flexDirection: "row", padding: 4, borderRadius: 14, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line, marginBottom: 12 },
    segment: { flex: 1, flexDirection: "row", gap: 6, height: 42, borderRadius: 11, alignItems: "center", justifyContent: "center" },
    segmentOn: { backgroundColor: Colors.wine },
    segmentText: { fontSize: 15, fontWeight: "700", color: Colors.muted },
    segmentTextOn: { color: Colors.ivory },
    summary: { fontSize: 13, color: Colors.muted, marginBottom: 12, marginLeft: 4 },

    card: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, marginBottom: 10, borderRadius: 16, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line },
    name: { fontSize: 16, fontWeight: "700", color: Colors.ink },
    description: { fontSize: 13, color: Colors.muted, marginTop: 3 },
    editHint: { fontSize: 11, color: Colors.goldDark, marginTop: 4, fontWeight: "600" },
    side: { alignItems: "center", gap: 10 },

    errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, marginBottom: 12, borderRadius: 12, backgroundColor: "#FBEAEA" },
    errorText: { flex: 1, fontSize: 14, color: Colors.error },
    empty: { alignItems: "center", paddingTop: 40, gap: 8 },
    emptyTitle: { fontSize: 18, fontWeight: "700", color: Colors.ink },

    fab: { position: "absolute", right: 20, flexDirection: "row", alignItems: "center", gap: 8, height: 54, paddingHorizontal: 20, borderRadius: 27, backgroundColor: Colors.wine, borderWidth: 2, borderColor: Colors.gold, elevation: 6 },
    fabText: { color: Colors.ivory, fontWeight: "700", fontSize: 15 },

    backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(30,16,48,0.45)" },
    sheet: { backgroundColor: Colors.ivory, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 10 },
    handle: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: Colors.line, marginBottom: 14 },
    sheetTitle: { fontSize: 18, fontWeight: "800", color: Colors.ink },
    cancel: { alignItems: "center", paddingVertical: 14 },
    cancelText: { fontSize: 15, fontWeight: "600", color: Colors.muted },
});