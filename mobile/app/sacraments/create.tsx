import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    StyleSheet,
} from "react-native";

import {
    useEffect,
    useState,
} from "react";

import {
    router,
} from "expo-router";

import {
    getMembers,
} from "../../services/members";

import {
    createSacrament,
    SacramentType,
} from "../../services/sacraments";


type Member = {
    id: number;
    member_code: string;
    first_name: string;
    last_name: string;
    phone: string;
    active: boolean;
};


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


export default function CreateSacramentScreen() {

    const [
        members,
        setMembers
    ] = useState<Member[]>([]);

    const [
        selectedMember,
        setSelectedMember
    ] = useState<number | null>(null);

    const [
        sacramentType,
        setSacramentType
    ] = useState<SacramentType>("BAPTISM");

    const [
        date,
        setDate
    ] = useState("");

    const [
        celebrant,
        setCelebrant
    ] = useState("");

    const [
        book,
        setBook
    ] = useState("");

    const [
        page,
        setPage
    ] = useState("");

    const [
        number,
        setNumber
    ] = useState("");

    const [
        observations,
        setObservations
    ] = useState("");

    const [
        loading,
        setLoading
    ] = useState(false);


    useEffect(() => {
        loadMembers();
    }, []);


    const loadMembers = async () => {

        try {

            const data =
                await getMembers();

            setMembers(
                data.filter(
                    (member: Member) =>
                        member.active
                )
            );

        } catch (error) {

            console.log(error);

            Alert.alert(
                "Erro",
                "Não foi possível carregar os membros."
            );
        }
    };


    const handleCreate = async () => {

        if (!selectedMember) {

            Alert.alert(
                "Validação",
                "Selecione o membro."
            );

            return;
        }


        if (!date.trim()) {

            Alert.alert(
                "Validação",
                "Informe a data do sacramento."
            );

            return;
        }


        if (!celebrant.trim()) {

            Alert.alert(
                "Validação",
                "Informe o celebrante."
            );

            return;
        }


        setLoading(true);


        try {

            await createSacrament({

                member: selectedMember,

                sacrament_type:
                    sacramentType,

                date:
                    date.trim(),

                celebrant:
                    celebrant.trim(),

                book:
                    book.trim(),

                page:
                    page.trim(),

                number:
                    number.trim(),

                observations:
                    observations.trim(),
            });


            Alert.alert(
                "Sucesso",
                "Sacramento registado com sucesso.",
                [
                    {
                        text: "OK",
                        onPress: () => {
                            router.back();
                        },
                    },
                ]
            );


        } catch (error) {

            console.log(error);

            Alert.alert(
                "Erro",
                "Não foi possível registar o sacramento."
            );

        } finally {

            setLoading(false);
        }
    };


    return (

        <ScrollView
            contentContainerStyle={
                styles.container
            }
        >

            <Text
                style={styles.title}
            >
                Novo Sacramento
            </Text>


            <Text
                style={styles.subtitle}
            >
                Registar novo sacramento
            </Text>


            {/* MEMBRO */}

            <Text
                style={styles.label}
            >
                Membro
            </Text>


            {members.map((member) => (

                <TouchableOpacity
                    key={member.id}
                    style={[
                        styles.memberOption,

                        selectedMember === member.id &&
                            styles.memberOptionSelected,
                    ]}
                    onPress={() =>
                        setSelectedMember(member.id)
                    }
                >

                    <Text
                        style={[
                            styles.memberText,

                            selectedMember === member.id &&
                                styles.memberTextSelected,
                        ]}
                    >
                        {member.first_name}{" "}
                        {member.last_name}
                    </Text>

                    <Text
                        style={styles.memberCode}
                    >
                        {member.member_code}
                    </Text>

                </TouchableOpacity>

            ))}


            {/* TIPO */}

            <Text
                style={styles.label}
            >
                Tipo de Sacramento
            </Text>


            <View
                style={styles.typeContainer}
            >

                {sacramentTypes.map((type) => (

                    <TouchableOpacity
                        key={type.value}
                        style={[
                            styles.typeButton,

                            sacramentType === type.value &&
                                styles.typeButtonSelected,
                        ]}
                        onPress={() =>
                            setSacramentType(
                                type.value
                            )
                        }
                    >

                        <Text
                            style={[
                                styles.typeText,

                                sacramentType === type.value &&
                                    styles.typeTextSelected,
                            ]}
                        >
                            {type.label}
                        </Text>

                    </TouchableOpacity>

                ))}

            </View>


            {/* DATA */}

            <Text
                style={styles.label}
            >
                Data
            </Text>


            <TextInput
                style={styles.input}
                placeholder="AAAA-MM-DD"
                value={date}
                onChangeText={setDate}
            />


            {/* CELEBRANTE */}

            <Text
                style={styles.label}
            >
                Celebrante
            </Text>


            <TextInput
                style={styles.input}
                placeholder="Nome do celebrante"
                value={celebrant}
                onChangeText={setCelebrant}
            />


            {/* LIVRO */}

            <Text
                style={styles.label}
            >
                Livro
            </Text>


            <TextInput
                style={styles.input}
                placeholder="Número do livro"
                value={book}
                onChangeText={setBook}
            />


            {/* PÁGINA */}

            <Text
                style={styles.label}
            >
                Página
            </Text>


            <TextInput
                style={styles.input}
                placeholder="Número da página"
                value={page}
                onChangeText={setPage}
            />


            {/* NÚMERO */}

            <Text
                style={styles.label}
            >
                Número do Registo
            </Text>


            <TextInput
                style={styles.input}
                placeholder="Número"
                value={number}
                onChangeText={setNumber}
            />


            {/* OBSERVAÇÕES */}

            <Text
                style={styles.label}
            >
                Observações
            </Text>


            <TextInput
                style={[
                    styles.input,
                    styles.textArea,
                ]}
                placeholder="Observações adicionais"
                value={observations}
                onChangeText={setObservations}
                multiline
                numberOfLines={4}
            />


            {/* BOTÃO */}

            <TouchableOpacity
                style={styles.saveButton}
                onPress={handleCreate}
                disabled={loading}
            >

                <Text
                    style={styles.saveButtonText}
                >
                    {loading
                        ? "A guardar..."
                        : "Guardar Sacramento"}
                </Text>

            </TouchableOpacity>


            <TouchableOpacity
                style={styles.cancelButton}
                onPress={() =>
                    router.back()
                }
            >

                <Text
                    style={styles.cancelButtonText}
                >
                    Cancelar
                </Text>

            </TouchableOpacity>

        </ScrollView>
    );
}


const styles = StyleSheet.create({

    container: {
        padding: 20,
        paddingBottom: 40,
    },

    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 5,
    },

    subtitle: {
        fontSize: 14,
        color: "#64748b",
        marginBottom: 25,
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        marginTop: 15,
    },

    input: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        backgroundColor: "#fff",
    },

    textArea: {
        minHeight: 100,
        textAlignVertical: "top",
    },

    memberOption: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 10,
        padding: 14,
        marginBottom: 8,
        backgroundColor: "#fff",
    },

    memberOptionSelected: {
        borderColor: "#2563eb",
        backgroundColor: "#eff6ff",
    },

    memberText: {
        fontSize: 15,
        fontWeight: "600",
    },

    memberTextSelected: {
        color: "#2563eb",
    },

    memberCode: {
        marginTop: 3,
        fontSize: 12,
        color: "#64748b",
    },

    typeContainer: {
        gap: 8,
    },

    typeButton: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 10,
        padding: 13,
        backgroundColor: "#fff",
    },

    typeButtonSelected: {
        borderColor: "#2563eb",
        backgroundColor: "#eff6ff",
    },

    typeText: {
        fontSize: 14,
        fontWeight: "500",
    },

    typeTextSelected: {
        color: "#2563eb",
        fontWeight: "700",
    },

    saveButton: {
        marginTop: 25,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        backgroundColor: "#2563eb",
    },

    saveButtonText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "700",
    },

    cancelButton: {
        marginTop: 10,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        backgroundColor: "#e2e8f0",
    },

    cancelButtonText: {
        color: "#334155",
        fontSize: 15,
        fontWeight: "600",
    },

});