import { useState } from "react";
import GoogleButton from "../components/auth/GoogleButton";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { router } from "expo-router";

import { LinearGradient } from "expo-linear-gradient";

import {
    MaterialCommunityIcons,
} from "@expo/vector-icons";

import {
    useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
    useFonts,
    CormorantGaramond_700Bold,
    CormorantGaramond_500Medium_Italic,
} from "@expo-google-fonts/cormorant-garamond";

import LoginForm from "../components/forms/LoginForm";

import { login } from "../services/auth";

import Colors, {
    fonts,
} from "../theme/colors";

export default function LoginScreen() {
    const insets =
        useSafeAreaInsets();

    const [error, setError] =
        useState<string | null>(null);

    const [fontsLoaded] =
        useFonts({
            CormorantGaramond_700Bold,
            CormorantGaramond_500Medium_Italic,
        });

    const handleLogin = async (
        email: string,
        password: string
    ) => {
        setError(null);

        try {
            await login(
                email,
                password
            );

            router.replace(
                "/(tabs)"
            );
        } catch (err: any) {
            if (!err?.response) {
                setError(
                    "Sem ligação ao servidor. Verifique a internet e tente de novo."
                );
                return;
            }
            // Conta à espera de aprovação, ou pedido recusado: mostra a explicação do servidor
            if (
                err.response.status === 403 &&
                err.response.data?.detail
            ) {
                setError(err.response.data.detail);
                return;
            }

            if (
                err.response.status === 401 ||
                err.response.status === 400
            ) {
                setError(
                    "Email ou senha incorretos."
                );
                return;
            }

            setError(
                "O servidor não respondeu como esperado. Tente daqui a pouco."
            );
        }
    };

    const titleFont =
        fontsLoaded
            ? {
                  fontFamily:
                      fonts.display,
              }
            : {
                  fontWeight:
                      "700" as const,
              };

    const italicFont =
        fontsLoaded
            ? {
                  fontFamily:
                      fonts.displayItalic,
              }
            : {
                  fontStyle:
                      "italic" as const,
              };

    return (
        <LinearGradient
            colors={[
                Colors.wine,
                "#2E0F2A",
                Colors.night,
            ]}
            locations={[
                0,
                0.55,
                1,
            ]}
            style={styles.flex}
        >
            <StatusBar
                barStyle="light-content"
            />

            <View
                pointerEvents="none"
                style={
                    StyleSheet.absoluteFill
                }
            >
                <View
                    style={[
                        styles.glow,
                        {
                            top: -60,
                            left: -80,
                            backgroundColor:
                                Colors.gold,
                            opacity: 0.18,
                        },
                    ]}
                />

                <View
                    style={[
                        styles.glow,
                        {
                            top: 120,
                            right: -110,
                            backgroundColor:
                                "#3F5FA8",
                            opacity: 0.22,
                        },
                    ]}
                />

                <View
                    style={[
                        styles.glowSmall,
                        {
                            top: 40,
                            right: 60,
                            backgroundColor:
                                "#8E2B4A",
                            opacity: 0.35,
                        },
                    ]}
                />
            </View>

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={
                    Platform.OS === "ios"
                        ? "padding"
                        : undefined
                }
            >
                <ScrollView
                    contentContainerStyle={[
                        styles.scroll,
                        {
                            paddingTop:
                                insets.top +
                                32,
                        },
                    ]}
                    keyboardShouldPersistTaps="handled"
                    bounces={false}
                    showsVerticalScrollIndicator={
                        false
                    }
                >
                    <View
                        style={styles.header}
                    >
                        <View
                            style={
                                styles.archOuter
                            }
                        >
                            <View
                                style={
                                    styles.archInner
                                }
                            >
                                <MaterialCommunityIcons
                                    name="church"
                                    size={46}
                                    color={
                                        Colors.gold
                                    }
                                />
                            </View>
                        </View>

                        <Text
                            style={[
                                styles.title,
                                titleFont,
                            ]}
                        >
                            Paróquia Digital
                        </Text>

                        <Text
                            style={[
                                styles.subtitle,
                                italicFont,
                            ]}
                        >
                            Gestão da comunidade,
                            dos sacramentos e da
                            catequese
                        </Text>
                    </View>

                    <View
                        style={[
                            styles.sheet,
                            {
                                paddingBottom:
                                    insets.bottom +
                                    28,
                            },
                        ]}
                    >
                        <View
                            style={
                                styles.sheetOrnament
                            }
                        >
                            <View
                                style={
                                    styles.ornamentLine
                                }
                            />

                            <MaterialCommunityIcons
                                name="cross"
                                size={16}
                                color={
                                    Colors.gold
                                }
                            />

                            <View
                                style={
                                    styles.ornamentLine
                                }
                            />
                        </View>

                        <Text
                            style={[
                                styles.sheetTitle,
                                titleFont,
                            ]}
                        >
                           Bem-vindo de volta à paróquia
                        </Text>

                        <Text
                            style={
                                styles.sheetText
                            }
                        >
                            Entre com o email da
                            sua conta.
                        </Text>

                                             <LoginForm
                            onSubmit={handleLogin}
                            onForgotPassword={() => router.push("/forgot-password")}
                            error={error}
                        />
                        <GoogleButton
                            onResult={(r) => {
                                if (r.kind === "loggedIn") router.replace("/(tabs)");
                                else if (r.kind === "pending" || r.kind === "error") setError(r.message);
                            }}
                        />

                        <Pressable
                            onPress={() => router.push("/activate")}
                            style={({ pressed }) => [
                                styles.activate,
                                pressed && { opacity: 0.8 },
                            ]}
                            accessibilityRole="button"
                        >
                            <MaterialCommunityIcons
                                name="email-open-outline"
                                size={20}
                                color={Colors.wine}
                            />
                            <Text style={styles.activateText}>
                                Recebeu um convite? Ativar conta
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() => router.push("/signup")}
                            style={styles.signup}
                            hitSlop={8}
                            accessibilityRole="link"
                        >
                            <Text style={styles.footer}>
                                Não tem conta?{" "}
                                <Text style={styles.signupLink}>Criar conta</Text>
                            </Text>
                        </Pressable>

                      
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const ARCH_W = 104;

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },

    scroll: {
        flexGrow: 1,
        justifyContent: "flex-end",
    },

    glow: {
        position: "absolute",
        width: 320,
        height: 320,
        borderRadius: 160,
    },

    glowSmall: {
        position: "absolute",
        width: 120,
        height: 120,
        borderRadius: 60,
    },

    header: {
        alignItems: "center",
        paddingHorizontal: 28,
        paddingBottom: 36,
    },

    archOuter: {
        width: ARCH_W,
        height: ARCH_W * 1.25,
        borderTopLeftRadius:
            ARCH_W / 2,
        borderTopRightRadius:
            ARCH_W / 2,
        borderBottomLeftRadius: 8,
        borderBottomRightRadius: 8,
        borderWidth: 2,
        borderColor: Colors.gold,
        padding: 6,
        marginBottom: 22,
    },

    archInner: {
        flex: 1,
        borderTopLeftRadius:
            (ARCH_W - 12) / 2,
        borderTopRightRadius:
            (ARCH_W - 12) / 2,
        borderBottomLeftRadius: 4,
        borderBottomRightRadius: 4,
        backgroundColor:
            "rgba(201,162,74,0.10)",
        borderWidth: 1,
        borderColor:
            "rgba(201,162,74,0.45)",
        alignItems: "center",
        justifyContent: "center",
    },

    title: {
        fontSize: 36,
        color: Colors.ivory,
        textAlign: "center",
    },

    subtitle: {
        maxWidth: 300,
        marginTop: 6,
        fontSize: 18,
        lineHeight: 24,
        color: "rgba(250,246,238,0.75)",
        textAlign: "center",
    },

    sheet: {
        paddingHorizontal: 24,
        paddingTop: 20,
        backgroundColor: Colors.ivory,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
    },

    sheetOrnament: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        marginBottom: 14,
    },

    ornamentLine: {
        width: 40,
        height: 1,
        backgroundColor: Colors.gold,
        opacity: 0.6,
    },

    sheetTitle: {
        fontSize: 28,
        color: Colors.ink,
    },

    sheetText: {
        marginTop: 4,
        marginBottom: 24,
        fontSize: 15,
        color: Colors.muted,
    },

     activate: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 50,
        marginTop: 16,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.gold,
        backgroundColor: "rgba(201,162,74,0.08)",
    },

    activateText: {
        color: Colors.wine,
        fontWeight: "700",
        fontSize: 15,
    },
    
    footer: {
        marginTop: 24,
        fontSize: 14,
        lineHeight: 20,
        color: Colors.muted,
        textAlign: "center",
    },
        signup: {
        alignSelf: "center",
        paddingVertical: 4,
    },

    signupLink: {
        color: Colors.wine,
        fontWeight: "700",
    },
});