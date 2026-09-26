import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { Tabs, router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCurrentUser } from "../../hooks/useCurrentUser";
import { canSeeFinance, isParishStaff } from "../../utils/permissions";
import Colors from "../../theme/colors";

// Altura da barra SEM contar com o espaço dos botões do telemóvel
const BAR_HEIGHT = 58;

type IconName = keyof typeof Ionicons.glyphMap;

// Ícone cheio quando a aba está ativa, só o contorno quando não está
const icon =
    (active: IconName, inactive: IconName) =>
    ({ color, focused }: { color: string; focused: boolean }) => (
        <Ionicons name={focused ? active : inactive} color={color} size={24} />
    );

export default function TabLayout() {
    const [checking, setChecking] = useState(true);
    const { user } = useCurrentUser();

    // Espaço ocupado pela barra do sistema (voltar, início, recentes, ou a barra de gestos).
    // Muda de telemóvel para telemóvel, por isso é lido em cada aparelho.
    const insets = useSafeAreaInsets();
    const bottom = Math.max(insets.bottom, Platform.OS === "android" ? 8 : 0);

    useEffect(() => {
        AsyncStorage.getItem("access_token").then((token) => {
            if (!token) router.replace("/login");
            else setChecking(false);
        });
    }, []);

    if (checking) return null;

    const role = user?.role;
    const staff = isParishStaff(role);
    const finance = canSeeFinance(role);

    // href: null esconde a aba da barra, mas a página continua acessível por outros caminhos
    const show = (visible: boolean) => (visible ? undefined : null);

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: Colors.wine,
                tabBarInactiveTintColor: "#9A8B7B",
                tabBarHideOnKeyboard: true, // a barra esconde-se ao escrever, para não tapar o teclado
                tabBarStyle: {
                    height: BAR_HEIGHT + bottom,
                    paddingTop: 6,
                    paddingBottom: bottom,
                    backgroundColor: Colors.white,
                    borderTopWidth: 1,
                    borderTopColor: Colors.line,
                    elevation: 12,
                    shadowColor: Colors.night,
                    shadowOpacity: 0.08,
                    shadowRadius: 10,
                    shadowOffset: { width: 0, height: -2 },
                },
                tabBarItemStyle: { paddingVertical: 2 },
                tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
                // Em ecrãs com letra muito grande, o nome não empurra o ícone para fora
                tabBarAllowFontScaling: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{ title: "Início", tabBarIcon: icon("home", "home-outline") }}
            />

            <Tabs.Screen
                name="members"
                options={{
                    title: "Membros",
                    tabBarIcon: icon("people", "people-outline"),
                    href: show(staff),
                }}
            />

            <Tabs.Screen
                name="events"
                options={{ title: "Eventos", tabBarIcon: icon("calendar", "calendar-outline") }}
            />

            <Tabs.Screen
                name="groups"
                options={{ title: "Grupos", tabBarIcon: icon("people-circle", "people-circle-outline") }}
            />

            <Tabs.Screen
                name="finance"
                options={{
                    title: "Finanças",
                    tabBarIcon: icon("wallet", "wallet-outline"),
                    href: show(finance),
                }}
            />

            {/* Quem não é da tesouraria vê aqui as SUAS contribuições e recibos */}
            <Tabs.Screen
                name="contributions"
                options={{
                    title: "Contribuições",
                    tabBarIcon: icon("receipt", "receipt-outline"),
                    href: show(!finance),
                }}
            />

            {/* Fora da barra: abre-se no painel inicial (equipa) ou na ficha do membro */}
            <Tabs.Screen
                name="sacraments"
                options={{ title: "Sacramentos", href: null }}
            />

            <Tabs.Screen
                name="profile"
                options={{ title: "Perfil", tabBarIcon: icon("person-circle", "person-circle-outline") }}
            />
        </Tabs>
    );
}
