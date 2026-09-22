import { useEffect, useState } from "react";

import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { Picker } from "@react-native-picker/picker";

import { router } from "expo-router";

import {
    getMembers,
    searchMembers,
} from "../../services/members";

import {
    createSacrament,
    SacramentType,
} from "../../services/sacraments";


/* =========================================================
   TYPES
========================================================= */

type Member = {
    id: number;
    member_code: string;
    first_name: string;
    last_name: string;
    phone: string | null;
    active: boolean;
};


/* =========================================================
   CONSTANTS
========================================================= */

const MAX_MEMBER_RESULTS = 10;

const SEARCH_DEBOUNCE = 400;

const sacramentTypes: {
    value: SacramentType;
    label: string;
}[] = [
    {
        value: "BAPTISM",
        label: "Batismo",
    },
    {
        value: "COMMUNION",
        label: "Primeira Comunhão",
    },
    {
        value: "CONFIRMATION",
        label: "Crisma",
    },
    {
        value: "MARRIAGE",
        label: "Casamento",
    },
];


/* =========================================================
   HELPERS
========================================================= */

/**
 * Converte:
 *
 * DD/MM/AAAA
 *
 * para:
 *
 * AAAA-MM-DD
 *
 * Retorna null quando a data é inválida.
 */
const convertDateToApiFormat = (
    value: string
): string | null => {

    const parts = value.split("/");

    if (parts.length !== 3) {
        return null;
    }

    const [day, month, year] = parts;

    if (
        day.length !== 2 ||
        month.length !== 2 ||
        year.length !== 4
    ) {
        return null;
    }

    const dayNumber = Number(day);
    const monthNumber = Number(month);
    const yearNumber = Number(year);

    if (
        !Number.isInteger(dayNumber) ||
        !Number.isInteger(monthNumber) ||
        !Number.isInteger(yearNumber)
    ) {
        return null;
    }

    if (
        monthNumber < 1 ||
        monthNumber > 12 ||
        dayNumber < 1 ||
        dayNumber > 31
    ) {
        return null;
    }

    const date = new Date(
        yearNumber,
        monthNumber - 1,
        dayNumber
    );

    /*
     * O JavaScript corrige automaticamente datas inválidas.
     *
     * Exemplo:
     * 31/02/2026
     *
     * vira março.
     *
     * Por isso verificamos novamente
     * dia, mês e ano.
     */
    if (
        date.getFullYear() !== yearNumber ||
        date.getMonth() !== monthNumber - 1 ||
        date.getDate() !== dayNumber
    ) {
        return null;
    }

    return `${year}-${month}-${day}`;
};


/**
 * Aplica a máscara:
 *
 * DD/MM/AAAA
 */
const formatDateInput = (
    value: string
): string => {

    const numbers = value
        .replace(/\D/g, "")
        .slice(0, 8);

    if (numbers.length <= 2) {
        return numbers;
    }

    if (numbers.length <= 4) {
        return (
            `${numbers.slice(0, 2)}/` +
            `${numbers.slice(2)}`
        );
    }

    return (
        `${numbers.slice(0, 2)}/` +
        `${numbers.slice(2, 4)}/` +
        `${numbers.slice(4)}`
    );
};


/* =========================================================
   COMPONENT
========================================================= */

export default function CreateSacramentScreen() {

    /* -----------------------------------------------------
       MEMBER
    ----------------------------------------------------- */

    const [members, setMembers] =
        useState<Member[]>([]);

    const [selectedMember, setSelectedMember] =
        useState<Member | null>(null);

    const [memberSearch, setMemberSearch] =
        useState("");

    const [memberModalVisible, setMemberModalVisible] =
        useState(false);

    const [searchingMembers, setSearchingMembers] =
        useState(false);


    /* -----------------------------------------------------
       SACRAMENT
    ----------------------------------------------------- */

    const [sacramentType, setSacramentType] =
        useState<SacramentType>("BAPTISM");

    const [date, setDate] =
        useState("");

    const [celebrant, setCelebrant] =
        useState("");

    const [book, setBook] =
        useState("");

    const [page, setPage] =
        useState("");

    const [number, setNumber] =
        useState("");

    const [observations, setObservations] =
        useState("");


    /* -----------------------------------------------------
       UI
    ----------------------------------------------------- */

    const [loading, setLoading] =
        useState(false);


    /* =====================================================
       MEMBER FUNCTIONS
    ===================================================== */

    /**
     * Carrega apenas alguns membros para mostrar
     * inicialmente no selector.
     */
    const loadInitialMembers = async () => {

        try {

            setSearchingMembers(true);

            const data = await getMembers();

            const activeMembers =
                data
                    .filter(
                        (member: Member) =>
                            member.active
                    )
                    .slice(
                        0,
                        MAX_MEMBER_RESULTS
                    );

            setMembers(activeMembers);

        } catch (error) {

            console.log(
                "Erro ao carregar membros:",
                error
            );

            setMembers([]);

        } finally {

            setSearchingMembers(false);

        }
    };


    /**
     * Abre o selector de membros.
     */
    const openMemberSelector = async () => {

        setMemberSearch("");

        setMemberModalVisible(true);

        await loadInitialMembers();
    };


    /**
     * Fecha o selector.
     */
    const closeMemberSelector = () => {

        setMemberModalVisible(false);

        setMemberSearch("");
    };


    /**
     * Pesquisa membros.
     *
     * A pesquisa real é feita pelo backend.
     */
    const performMemberSearch = async (
        value: string
    ) => {

        const search = value.trim();

        if (!search) {

            await loadInitialMembers();

            return;
        }

        try {

            setSearchingMembers(true);

            const data =
                await searchMembers(search);

            const activeMembers =
                data
                    .filter(
                        (member: Member) =>
                            member.active
                    )
                    .slice(
                        0,
                        MAX_MEMBER_RESULTS
                    );

            setMembers(activeMembers);

        } catch (error) {

            console.log(
                "Erro ao pesquisar membros:",
                error
            );

            setMembers([]);

        } finally {

            setSearchingMembers(false);

        }
    };


    /**
     * Debounce da pesquisa.
     *
     * Evita fazer uma chamada à API
     * a cada tecla digitada.
     */
    useEffect(() => {

        if (!memberModalVisible) {
            return;
        }

        const timer =
            setTimeout(() => {

                performMemberSearch(
                    memberSearch
                );

            }, SEARCH_DEBOUNCE);

        return () => {
            clearTimeout(timer);
        };

    }, [
        memberSearch,
        memberModalVisible,
    ]);


    /**
     * Seleciona um membro.
     */
    const handleSelectMember = (
        member: Member
    ) => {

        setSelectedMember(member);

        closeMemberSelector();
    };


    /**
     * Remove o membro selecionado.
     */
    const clearSelectedMember = () => {

        setSelectedMember(null);
    };


    /* =====================================================
       DATE
    ===================================================== */

    const handleDateChange = (
        value: string
    ) => {

        setDate(
            formatDateInput(value)
        );
    };


    /* =====================================================
       CREATE
    ===================================================== */

    const handleCreate = async () => {

        if (loading) {
            return;
        }


        /* ---------------------------------------------
           MEMBER
        --------------------------------------------- */

        if (!selectedMember) {

            Alert.alert(
                "Membro obrigatório",
                "Selecione o membro que receberá o sacramento."
            );

            return;
        }


        /* ---------------------------------------------
           DATE
        --------------------------------------------- */

        const apiDate =
            convertDateToApiFormat(date);

        if (!apiDate) {

            Alert.alert(
                "Data inválida",
                "Informe uma data válida no formato DD/MM/AAAA."
            );

            return;
        }


        /* ---------------------------------------------
           CELEBRANT
        --------------------------------------------- */

        const cleanCelebrant =
            celebrant.trim();

        if (!cleanCelebrant) {

            Alert.alert(
                "Celebrante obrigatório",
                "Informe o nome do celebrante."
            );

            return;
        }


        /* ---------------------------------------------
           API
        --------------------------------------------- */

        try {

            setLoading(true);

            await createSacrament({

                member:
                    selectedMember.id,

                sacrament_type:
                    sacramentType,

                date:
                    apiDate,

                celebrant:
                    cleanCelebrant,

                book:
                    book.trim() ||
                    undefined,

                page:
                    page.trim() ||
                    undefined,

                number:
                    number.trim() ||
                    undefined,

                observations:
                    observations.trim() ||
                    undefined,
            });


            Alert.alert(
                "Sucesso",
                "Sacramento registado com sucesso.",
                [
                    {
                        text: "OK",
                        onPress: () =>
                            router.back(),
                    },
                ]
            );

        } catch (error) {

            console.log(
                "Erro ao criar sacramento:",
                error
            );

            Alert.alert(
                "Erro",
                "Não foi possível registar o sacramento."
            );

        } finally {

            setLoading(false);
        }
    };


    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <KeyboardAvoidingView
            style={styles.container}
            behavior={
                Platform.OS === "ios"
                    ? "padding"
                    : undefined
            }
        >

            <ScrollView
                contentContainerStyle={
                    styles.content
                }
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >

                {/* =========================================
                    HEADER
                ========================================= */}

                <View style={styles.header}>

                    <Text style={styles.title}>
                        Novo Sacramento
                    </Text>

                    <Text style={styles.subtitle}>
                        Registe um novo sacramento
                    </Text>

                </View>


                {/* =========================================
                    MEMBRO
                ========================================= */}

                <View style={styles.section}>

                    <Text style={styles.label}>
                        Membro
                    </Text>

                    <TouchableOpacity
                        style={styles.selectButton}
                        onPress={
                            openMemberSelector
                        }
                    >

                        <View
                            style={
                                styles.selectContent
                            }
                        >

                            {selectedMember ? (

                                <>
                                    <Text
                                        style={
                                            styles.selectText
                                        }
                                    >
                                        {
                                            selectedMember.first_name
                                        }{" "}
                                        {
                                            selectedMember.last_name
                                        }
                                    </Text>

                                    <Text
                                        style={
                                            styles.selectSecondaryText
                                        }
                                    >
                                        {
                                            selectedMember.member_code
                                        }
                                    </Text>
                                </>

                            ) : (

                                <Text
                                    style={
                                        styles.placeholderText
                                    }
                                >
                                    Selecionar membro
                                </Text>

                            )}

                        </View>

                        <Text
                            style={
                                styles.selectArrow
                            }
                        >
                            ▼
                        </Text>

                    </TouchableOpacity>


                    {selectedMember && (

                        <TouchableOpacity
                            style={
                                styles.clearMemberButton
                            }
                            onPress={
                                clearSelectedMember
                            }
                        >

                            <Text
                                style={
                                    styles.clearMemberText
                                }
                            >
                                Alterar membro
                            </Text>

                        </TouchableOpacity>

                    )}

                </View>


                {/* =========================================
                    TIPO
                ========================================= */}

                <View style={styles.section}>

                    <Text style={styles.label}>
                        Tipo de Sacramento
                    </Text>

                    <View
                        style={
                            styles.pickerContainer
                        }
                    >

                        <Picker
                            selectedValue={
                                sacramentType
                            }
                            onValueChange={(
                                value: SacramentType
                            ) =>
                                setSacramentType(
                                    value
                                )
                            }
                        >

                            {sacramentTypes.map(
                                (type) => (

                                    <Picker.Item
                                        key={
                                            type.value
                                        }
                                        label={
                                            type.label
                                        }
                                        value={
                                            type.value
                                        }
                                    />

                                )
                            )}

                        </Picker>

                    </View>

                </View>


                {/* =========================================
                    DATA
                ========================================= */}

                <View style={styles.section}>

                    <Text style={styles.label}>
                        Data do Sacramento
                    </Text>

                    <TextInput
                        value={date}
                        onChangeText={
                            handleDateChange
                        }
                        placeholder="DD/MM/AAAA"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                        keyboardType="number-pad"
                        maxLength={10}
                    />

                    <Text
                        style={
                            styles.inputHint
                        }
                    >
                        Formato: DD/MM/AAAA
                    </Text>

                </View>


                {/* =========================================
                    CELEBRANTE
                ========================================= */}

                <View style={styles.section}>

                    <Text style={styles.label}>
                        Celebrante
                    </Text>

                    <TextInput
                        value={celebrant}
                        onChangeText={
                            setCelebrant
                        }
                        placeholder="Nome do celebrante"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                        autoCapitalize="words"
                    />

                </View>


                {/* =========================================
                    DADOS DO REGISTO
                ========================================= */}

                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        Dados do Registo
                    </Text>

                    <TextInput
                        value={book}
                        onChangeText={setBook}
                        placeholder="Livro"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                    />

                    <TextInput
                        value={page}
                        onChangeText={setPage}
                        placeholder="Página"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                        keyboardType="numeric"
                    />

                    <TextInput
                        value={number}
                        onChangeText={setNumber}
                        placeholder="Número"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                        keyboardType="numeric"
                    />

                </View>


                {/* =========================================
                    OBSERVAÇÕES
                ========================================= */}

                <View style={styles.section}>

                    <Text style={styles.label}>
                        Observações
                    </Text>

                    <TextInput
                        value={observations}
                        onChangeText={
                            setObservations
                        }
                        placeholder="Observações adicionais..."
                        placeholderTextColor="#9ca3af"
                        style={[
                            styles.input,
                            styles.textArea,
                        ]}
                        multiline
                        textAlignVertical="top"
                    />

                </View>


                {/* =========================================
                    ACTIONS
                ========================================= */}

                <View style={styles.actions}>

                    <TouchableOpacity
                        style={
                            styles.cancelButton
                        }
                        onPress={() =>
                            router.back()
                        }
                        disabled={loading}
                    >

                        <Text
                            style={
                                styles.cancelButtonText
                            }
                        >
                            Cancelar
                        </Text>

                    </TouchableOpacity>


                    <TouchableOpacity
                        style={[
                            styles.saveButton,
                            loading &&
                                styles.saveButtonDisabled,
                        ]}
                        onPress={
                            handleCreate
                        }
                        disabled={loading}
                    >

                        <Text
                            style={
                                styles.saveButtonText
                            }
                        >
                            {loading
                                ? "A guardar..."
                                : "Guardar Sacramento"}
                        </Text>

                    </TouchableOpacity>

                </View>

            </ScrollView>


            {/* =============================================
                MEMBER SELECT MODAL
            ============================================= */}

            <Modal
                visible={
                    memberModalVisible
                }
                transparent
                animationType="slide"
                onRequestClose={
                    closeMemberSelector
                }
            >

                <View
                    style={
                        styles.modalOverlay
                    }
                >

                    <View
                        style={
                            styles.memberModal
                        }
                    >

                        {/* MODAL HEADER */}

                        <View
                            style={
                                styles.modalHeader
                            }
                        >

                            <View
                                style={
                                    styles.modalHeaderText
                                }
                            >

                                <Text
                                    style={
                                        styles.modalTitle
                                    }
                                >
                                    Selecionar membro
                                </Text>

                                <Text
                                    style={
                                        styles.modalSubtitle
                                    }
                                >
                                    Pesquise pelo nome ou código
                                </Text>

                            </View>


                            <Pressable
                                onPress={
                                    closeMemberSelector
                                }
                                style={
                                    styles.closeButton
                                }
                            >

                                <Text
                                    style={
                                        styles.closeButtonText
                                    }
                                >
                                    ×
                                </Text>

                            </Pressable>

                        </View>


                        {/* SEARCH */}

                        <TextInput
                            value={
                                memberSearch
                            }
                            onChangeText={
                                setMemberSearch
                            }
                            placeholder="Pesquisar membro..."
                            placeholderTextColor="#9ca3af"
                            style={
                                styles.modalSearch
                            }
                            autoFocus
                            autoCapitalize="words"
                        />


                        {/* RESULTS */}

                        {searchingMembers ? (

                            <View
                                style={
                                    styles.modalMessageContainer
                                }
                            >

                                <Text
                                    style={
                                        styles.modalMessage
                                    }
                                >
                                    A pesquisar...
                                </Text>

                            </View>

                        ) : (

                            <FlatList
                                data={members}
                                keyExtractor={(
                                    item
                                ) =>
                                    item.id.toString()
                                }
                                keyboardShouldPersistTaps="handled"
                                showsVerticalScrollIndicator={
                                    false
                                }
                                ListEmptyComponent={

                                    <View
                                        style={
                                            styles.modalMessageContainer
                                        }
                                    >

                                        <Text
                                            style={
                                                styles.modalMessage
                                            }
                                        >
                                            {memberSearch.trim()
                                                ? "Nenhum membro encontrado."
                                                : "Nenhum membro disponível."}
                                        </Text>

                                    </View>
                                }
                                renderItem={({
                                    item,
                                }) => (

                                    <TouchableOpacity
                                        style={
                                            styles.memberOption
                                        }
                                        onPress={() =>
                                            handleSelectMember(
                                                item
                                            )
                                        }
                                    >

                                        <View
                                            style={
                                                styles.memberAvatar
                                            }
                                        >

                                            <Text
                                                style={
                                                    styles.memberAvatarText
                                                }
                                            >
                                                {item.first_name
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </Text>

                                        </View>


                                        <View
                                            style={
                                                styles.memberInfo
                                            }
                                        >

                                            <Text
                                                style={
                                                    styles.memberName
                                                }
                                            >
                                                {
                                                    item.first_name
                                                }{" "}
                                                {
                                                    item.last_name
                                                }
                                            </Text>

                                            <Text
                                                style={
                                                    styles.memberCode
                                                }
                                            >
                                                {
                                                    item.member_code
                                                }
                                            </Text>

                                        </View>


                                        <Text
                                            style={
                                                styles.memberArrow
                                            }
                                        >
                                            ›
                                        </Text>

                                    </TouchableOpacity>

                                )}
                            />

                        )}

                    </View>

                </View>

            </Modal>

        </KeyboardAvoidingView>
    );
}


/* =========================================================
   STYLES
========================================================= */

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#f8fafc",
    },

    content: {
        padding: 20,
        paddingBottom: 50,
    },


    /* ---------------------------------------------
       HEADER
    --------------------------------------------- */

    header: {
        marginBottom: 28,
    },

    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#111827",
    },

    subtitle: {
        marginTop: 5,
        fontSize: 15,
        color: "#6b7280",
    },


    /* ---------------------------------------------
       SECTIONS
    --------------------------------------------- */

    section: {
        marginBottom: 22,
    },

    label: {
        marginBottom: 8,
        fontSize: 15,
        fontWeight: "600",
        color: "#374151",
    },

    sectionTitle: {
        marginBottom: 10,
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
    },


    /* ---------------------------------------------
       SELECT
    --------------------------------------------- */

    selectButton: {
        minHeight: 52,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 10,
        backgroundColor: "#ffffff",
    },

    selectContent: {
        flex: 1,
    },

    selectText: {
        fontSize: 15,
        fontWeight: "500",
        color: "#111827",
    },

    placeholderText: {
        fontSize: 15,
        color: "#9ca3af",
    },

    selectSecondaryText: {
        marginTop: 3,
        fontSize: 12,
        color: "#6b7280",
    },

    selectArrow: {
        marginLeft: 10,
        fontSize: 12,
        color: "#6b7280",
    },

    clearMemberButton: {
        alignSelf: "flex-end",
        marginTop: 6,
    },

    clearMemberText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#2563eb",
    },


    /* ---------------------------------------------
       PICKER
    --------------------------------------------- */

    pickerContainer: {
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 10,
        backgroundColor: "#ffffff",
    },


    /* ---------------------------------------------
       INPUTS
    --------------------------------------------- */

    input: {
        height: 48,
        marginBottom: 10,
        paddingHorizontal: 13,
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 10,
        backgroundColor: "#ffffff",
        color: "#111827",
        fontSize: 15,
    },

    inputHint: {
        marginTop: -5,
        fontSize: 12,
        color: "#9ca3af",
    },

    textArea: {
        height: 100,
        paddingTop: 12,
    },


    /* ---------------------------------------------
       ACTIONS
    --------------------------------------------- */

    actions: {
        flexDirection: "row",
        gap: 10,
        marginTop: 5,
    },

    cancelButton: {
        flex: 1,
        height: 50,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 10,
        backgroundColor: "#ffffff",
    },

    cancelButtonText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#374151",
    },

    saveButton: {
        flex: 2,
        height: 50,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 10,
        backgroundColor: "#2563eb",
    },

    saveButtonDisabled: {
        opacity: 0.6,
    },

    saveButtonText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#ffffff",
    },


    /* ---------------------------------------------
       MEMBER MODAL
    --------------------------------------------- */

    modalOverlay: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor:
            "rgba(0, 0, 0, 0.4)",
    },

    memberModal: {
        height: "82%",
        padding: 20,
        backgroundColor: "#ffffff",
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
    },

    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 16,
    },

    modalHeaderText: {
        flex: 1,
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111827",
    },

    modalSubtitle: {
        marginTop: 3,
        fontSize: 13,
        color: "#6b7280",
    },

    closeButton: {
        width: 38,
        height: 38,
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 10,
        borderRadius: 19,
        backgroundColor: "#f3f4f6",
    },

    closeButtonText: {
        marginTop: -2,
        fontSize: 27,
        fontWeight: "400",
        color: "#6b7280",
    },

    modalSearch: {
        height: 48,
        marginBottom: 10,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 10,
        backgroundColor: "#f8fafc",
        color: "#111827",
        fontSize: 15,
    },

    modalMessageContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 30,
    },

    modalMessage: {
        fontSize: 14,
        color: "#6b7280",
        textAlign: "center",
    },


    /* ---------------------------------------------
       MEMBER ITEM
    --------------------------------------------- */

    memberOption: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9",
    },

    memberAvatar: {
        width: 42,
        height: 42,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
        borderRadius: 21,
        backgroundColor: "#dbeafe",
    },

    memberAvatarText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#2563eb",
    },

    memberInfo: {
        flex: 1,
    },

    memberName: {
        fontSize: 15,
        fontWeight: "600",
        color: "#111827",
    },

    memberCode: {
        marginTop: 3,
        fontSize: 13,
        color: "#6b7280",
    },

    memberArrow: {
        marginLeft: 10,
        fontSize: 24,
        color: "#9ca3af",
    },

});