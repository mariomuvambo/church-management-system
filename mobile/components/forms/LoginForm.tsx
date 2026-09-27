import { useRef, useState } from "react";

import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Colors from "../../theme/colors";

type Props = {
    onSubmit: (
        email: string,
        password: string
    ) => Promise<void>;

    onForgotPassword: () => void;

    error?: string | null;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm({
    onSubmit,
    onForgotPassword,
    error,
}: Props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [focused, setFocused] =
        useState<"email" | "password" | null>(null);

    const [localError, setLocalError] =
        useState<string | null>(null);

    const passwordRef =
        useRef<TextInput>(null);

    const handlePress = async () => {
        const cleanEmail =
            email.trim().toLowerCase();

        if (!cleanEmail || !password) {
            setLocalError(
                "Preencha o email e a senha para continuar."
            );
            return;
        }

        if (!EMAIL_REGEX.test(cleanEmail)) {
            setLocalError(
                "Este email não parece válido. Verifique e tente de novo."
            );
            return;
        }

        setLocalError(null);
        setLoading(true);

        try {
            await onSubmit(
                cleanEmail,
                password
            );
        } finally {
            setLoading(false);
        }
    };

    const message =
        localError ?? error ?? null;

    return (
        <View style={styles.container}>

            <Text style={styles.label}>
                Email
            </Text>

            <View
                style={[
                    styles.inputWrap,
                    focused === "email" &&
                        styles.inputFocused,
                ]}
            >
                <Ionicons
                    name="mail-outline"
                    size={20}
                    color={
                        focused === "email"
                            ? Colors.goldDark
                            : Colors.muted
                    }
                />

                <TextInput
                    placeholder="nome@paroquia.org"
                    placeholderTextColor="#B5A898"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    onSubmitEditing={() =>
                        passwordRef.current?.focus()
                    }
                    onFocus={() =>
                        setFocused("email")
                    }
                    onBlur={() =>
                        setFocused(null)
                    }
                    style={styles.input}
                    editable={!loading}
                />
            </View>

            <Text
                style={[
                    styles.label,
                    styles.passwordLabel,
                ]}
            >
                Senha
            </Text>

            <View
                style={[
                    styles.inputWrap,
                    focused === "password" &&
                        styles.inputFocused,
                ]}
            >
                <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={
                        focused === "password"
                            ? Colors.goldDark
                            : Colors.muted
                    }
                />

                <TextInput
                    ref={passwordRef}
                    placeholder="A sua senha"
                    placeholderTextColor="#B5A898"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="password"
                    textContentType="password"
                    returnKeyType="go"
                    onSubmitEditing={handlePress}
                    onFocus={() =>
                        setFocused("password")
                    }
                    onBlur={() =>
                        setFocused(null)
                    }
                    style={styles.input}
                    editable={!loading}
                />

                <Pressable
                    onPress={() =>
                        setShowPassword(
                            (value) => !value
                        )
                    }
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={
                        showPassword
                            ? "Ocultar senha"
                            : "Mostrar senha"
                    }
                >
                    <Ionicons
                        name={
                            showPassword
                                ? "eye-off-outline"
                                : "eye-outline"
                        }
                        size={20}
                        color={Colors.muted}
                    />
                </Pressable>
            </View>

            <Pressable
                onPress={onForgotPassword}
                style={styles.forgot}
                hitSlop={8}
                accessibilityRole="link"
            >
                <Text style={styles.forgotText}>
                    Esqueceu a senha?
                </Text>
            </Pressable>

            {message ? (
                <View
                    style={styles.errorBox}
                    accessibilityLiveRegion="polite"
                >
                    <Ionicons
                        name="alert-circle-outline"
                        size={18}
                        color={Colors.error}
                    />

                    <Text style={styles.errorText}>
                        {message}
                    </Text>
                </View>
            ) : null}

            <Pressable
                onPress={handlePress}
                disabled={loading}
                style={({ pressed }) => [
                    styles.button,
                    pressed &&
                        styles.buttonPressed,
                    loading &&
                        styles.buttonLoading,
                ]}
            >
                {loading ? (
                    <ActivityIndicator
                        color={Colors.ivory}
                    />
                ) : (
                    <>
                        <Text
                            style={
                                styles.buttonText
                            }
                        >
                            Entrar
                        </Text>

                        <Ionicons
                            name="log-in-outline"
                            size={20}
                            color={Colors.ivory}
                        />
                    </>
                )}
            </Pressable>

        </View>
    );
}



const styles = StyleSheet.create({
    container: {
        width: "100%",
    },

    label: {
        marginBottom: 8,
        fontSize: 13,
        fontWeight: "600",
        color: Colors.ink,
    },

    passwordLabel: {
        marginTop: 16,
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

    inputFocused: {
        borderColor: Colors.gold,
        backgroundColor: "#FFFDF8",
    },

    input: {
        flex: 1,
        height: "100%",
        fontSize: 16,
        color: Colors.ink,
    },

    forgot: {
        alignSelf: "flex-end",
        marginTop: 12,
        paddingVertical: 4,
    },

    forgotText: {
        color: Colors.wine,
        fontSize: 14,
        fontWeight: "600",
    },

    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 16,
        padding: 12,
        borderRadius: 12,
        backgroundColor: "#FBEAEA",
        gap: 8,
    },

    errorText: {
        flex: 1,
        color: Colors.error,
        fontSize: 14,
    },

    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        height: 56,
        marginTop: 24,
        borderRadius: 16,
        backgroundColor: Colors.wine,
        borderBottomWidth: 3,
        borderBottomColor: Colors.gold,
        gap: 10,
    },

    buttonPressed: {
        opacity: 0.9,
        transform: [
            {
                scale: 0.99,
            },
        ],
    },

    buttonLoading: {
        opacity: 0.8,
    },

    buttonText: {
        color: Colors.ivory,
        fontSize: 17,
        fontWeight: "700",
        letterSpacing: 0.3,
    },
});