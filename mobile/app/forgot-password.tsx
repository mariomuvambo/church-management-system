import { useState } from "react";

import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { router } from "expo-router";

import {
    LinearGradient,
} from "expo-linear-gradient";

import {
    Ionicons,
    MaterialCommunityIcons,
} from "@expo/vector-icons";

import {
    useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
    forgotPassword,
} from "../services/auth";

import Colors, {
    fonts,
} from "../theme/colors";

export default function ForgotPasswordScreen() {
    const insets =
        useSafeAreaInsets();

    const [email, setEmail] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const [sent, setSent] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const handleSend = async () => {
        const cleanEmail =
            email.trim().toLowerCase();

        const validEmail =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!validEmail.test(cleanEmail)) {
            setError(
                "Introduza um email válido."
            );
            return;
        }

        setError(null);
        setLoading(true);

        try {
            await forgotPassword(
                cleanEmail
            );

            setSent(true);
        } catch (err: any) {
            setError(
                err?.response
                    ? "Não foi possível enviar o email. Tente de novo."
                    : "Sem ligação ao servidor. Verifique a internet."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient
            colors={[
                Colors.wine,
                Colors.night,
            ]}
            style={styles.flex}
        >
            <KeyboardAvoidingView
                style={[
                    styles.flex,
                    {
                        paddingTop:
                            insets.top + 12,
                    },
                ]}
                behavior={
                    Platform.OS === "ios"
                        ? "padding"
                        : undefined
                }
            >
                <Pressable
                    onPress={() =>
                        router.back()
                    }
                    style={styles.back}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Voltar"
                >
                    <Ionicons
                        name="chevron-back"
                        size={24}
                        color={
                            Colors.ivory
                        }
                    />

                    <Text
                        style={
                            styles.backText
                        }
                    >
                        Voltar
                    </Text>
                </Pressable>

                <View
                    style={styles.center}
                >
                    <View
                        style={styles.card}
                    >
                        <View
                            style={
                                styles.iconCircle
                            }
                        >
                            <MaterialCommunityIcons
                                name={
                                    sent
                                        ? "email-check-outline"
                                        : "key-variant"
                                }
                                size={32}
                                color={
                                    Colors.wine
                                }
                            />
                        </View>

                        {sent ? (
                            <>
                                <Text
                                    style={
                                        styles.title
                                    }
                                >
                                    Verifique o
                                    seu email
                                </Text>

                                <Text
                                    style={
                                        styles.text
                                    }
                                >
                                    Se existir uma
                                    conta com{" "}
                                    {email.trim()},
                                    enviámos as
                                    instruções para
                                    criar uma nova
                                    senha.
                                </Text>

                                <Pressable
                                    style={
                                        styles.button
                                    }
                                    onPress={() =>
                                        router.replace(
                                            "/login"
                                        )
                                    }
                                >
                                    <Text
                                        style={
                                            styles.buttonText
                                        }
                                    >
                                        Voltar ao
                                        login
                                    </Text>
                                </Pressable>
                            </>
                        ) : (
                            <>
                                <Text
                                    style={
                                        styles.title
                                    }
                                >
                                    Recuperar senha
                                </Text>

                                <Text
                                    style={
                                        styles.text
                                    }
                                >
                                    Indique o email
                                    da sua conta e
                                    enviaremos um
                                    link para
                                    definir uma nova
                                    senha.
                                </Text>

                                <View
                                    style={
                                        styles.inputWrap
                                    }
                                >
                                    <Ionicons
                                        name="mail-outline"
                                        size={20}
                                        color={
                                            Colors.muted
                                        }
                                    />

                                    <TextInput
                                        placeholder="nome@paroquia.org"
                                        placeholderTextColor="#B5A898"
                                        value={email}
                                        onChangeText={
                                            setEmail
                                        }
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        keyboardType="email-address"
                                        autoComplete="email"
                                        textContentType="emailAddress"
                                        returnKeyType="send"
                                        onSubmitEditing={
                                            handleSend
                                        }
                                        style={
                                            styles.input
                                        }
                                        editable={
                                            !loading
                                        }
                                    />
                                </View>

                                {error ? (
                                    <Text
                                        style={
                                            styles.error
                                        }
                                    >
                                        {error}
                                    </Text>
                                ) : null}

                                <Pressable
                                    style={[
                                        styles.button,
                                        loading &&
                                            styles.buttonLoading,
                                    ]}
                                    onPress={
                                        handleSend
                                    }
                                    disabled={
                                        loading
                                    }
                                >
                                    {loading ? (
                                        <ActivityIndicator
                                            color={
                                                Colors.ivory
                                            }
                                        />
                                    ) : (
                                        <>
                                            <Text
                                                style={
                                                    styles.buttonText
                                                }
                                            >
                                                Enviar link
                                            </Text>

                                            <Ionicons
                                                name="paper-plane-outline"
                                                size={18}
                                                color={
                                                    Colors.ivory
                                                }
                                            />
                                        </>
                                    )}
                                </Pressable>
                            </>
                        )}
                    </View>
                </View>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },

    back: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        gap: 2,
    },

    backText: {
        color: Colors.ivory,
        fontSize: 16,
    },

    center: {
        flex: 1,
        justifyContent: "center",
        padding: 24,
    },

    card: {
        padding: 24,
        backgroundColor: Colors.ivory,
        borderRadius: 28,
        borderTopWidth: 3,
        borderTopColor: Colors.gold,
    },

    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
        marginBottom: 16,
        backgroundColor:
            "rgba(201,162,74,0.18)",
    },

    title: {
        fontFamily: fonts.display,
        fontSize: 28,
        color: Colors.ink,
        textAlign: "center",
    },

    text: {
        marginTop: 8,
        marginBottom: 22,
        fontSize: 15,
        lineHeight: 22,
        color: Colors.muted,
        textAlign: "center",
    },

    inputWrap: {
        flexDirection: "row",
        alignItems: "center",
        height: 54,
        paddingHorizontal: 16,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.line,
        backgroundColor: Colors.white,
        gap: 10,
    },

    input: {
        flex: 1,
        height: "100%",
        fontSize: 16,
        color: Colors.ink,
    },

    error: {
        marginTop: 10,
        fontSize: 14,
        color: Colors.error,
    },

    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        height: 54,
        marginTop: 20,
        borderRadius: 16,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
        gap: 8,
    },

    buttonLoading: {
        opacity: 0.8,
    },

    buttonText: {
        color: Colors.ivory,
        fontSize: 16,
        fontWeight: "700",
    },
});