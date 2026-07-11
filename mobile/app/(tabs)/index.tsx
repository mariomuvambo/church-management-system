import {

  View,
  ScrollView,
  ActivityIndicator,
  Animated,
  Text,
  TouchableOpacity

} from "react-native";

import {

  useEffect,
  useRef,
  useState

} from "react";

import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader";
import DashboardCard from "../../components/DashboardCard";
import GoalCard from "../../components/GoalCard";
import BalanceCard from "../../components/BalanceCard";

import { getDashboard } from "../../services/dashboard";
import { router } from "expo-router";

export default function Dashboard() {

  const [dashboard, setDashboard] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const fade = useRef(new Animated.Value(0)).current;

  const translate = useRef(new Animated.Value(30)).current;

  useEffect(() => {

    loadDashboard();

  }, []);

  const loadDashboard = async () => {

    const data = await getDashboard();

    setDashboard(data);

    setLoading(false);

    Animated.parallel([

      Animated.timing(fade, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),

      Animated.timing(translate, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      })

    ]).start();

  };

  if (loading) {

    return (

      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>

        <ActivityIndicator size="large" />

      </View>

    );

  }

  return (

    <SafeAreaView style={{ flex: 1 }}>

      <Animated.ScrollView

        contentContainerStyle={{
          padding: 20,
          paddingBottom: 40,
        }}

        style={{

          opacity: fade,

          transform: [

            {
              translateY: translate
            }

          ]

        }}

      >

        <AppHeader
          title="Dashboard"
          subtitle="Gestão Paroquial"
          icon="grid"
        />

        <View

          style={{

            flexDirection: "row",

            flexWrap: "wrap",

            justifyContent: "space-between"

          }}

        >

          <DashboardCard title="Membros" value={dashboard.members} icon="people" />

          <DashboardCard title="Famílias" value={dashboard.families} icon="home" />

          <DashboardCard title="Sacramentos" value={dashboard.sacraments} icon="ribbon" />

          <DashboardCard title="Eventos" value={dashboard.events} icon="calendar" />

          <DashboardCard title="Grupos" value={dashboard.groups} icon="people-circle" />

          <DashboardCard title="Contribuições" value={`${dashboard.contributions} MT`} icon="wallet" />

          <DashboardCard title="Despesas" value={`${dashboard.expenses} MT`} icon="card" />

        </View>



        <TouchableOpacity
          style={{
            backgroundColor: "#2563eb",
            paddingVertical: 16,
            borderRadius: 18,
            alignItems: "center",
            marginTop: 25,
            elevation: 5,
          }}
          onPress={() => router.push("/reports/financial")}
        >

          <Text
            style={{
              color: "#fff",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            📊 Ver Relatório Financeiro
          </Text>

        </TouchableOpacity>


        <BalanceCard balance={dashboard.balance} />



        <Text

          style={{

            fontSize: 22,

            fontWeight: "bold",

            marginBottom: 15

          }}

        >

          🎯 Metas Financeiras

        </Text>

        {

          dashboard.goals.map((goal: any) => (

            <GoalCard

              key={goal.id}

              goal={goal}

            />

          ))

        }

      </Animated.ScrollView>

    </SafeAreaView>

  );

}