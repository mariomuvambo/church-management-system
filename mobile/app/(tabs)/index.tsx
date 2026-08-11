import {
  View,
  ActivityIndicator,
  Animated,
} from "react-native";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { SafeAreaView } from "react-native-safe-area-context";

import { router } from "expo-router";

import AppHeader from "../../components/layout/AppHeader";
import DashboardCard from "../../components/cards/DashboardCard";
import BalanceCard from "../../components/cards/BalanceCard";
import GoalCard from "../../components/cards/GoalCard";
import QuickAction from "../../components/dashboard/QuickAction";
import SectionTitle from "../../components/layout/SectionTitle";
import ProgressCard from "../../components/cards/ProgressCard";

import { getDashboard } from "../../services/dashboard";
import PrimaryButton from "@/components/forms/PrimaryButton";

export default function Dashboard() {

  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fade = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {

    try {

      const data = await getDashboard();

      setDashboard(data);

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
        }),

      ]).start();

    } catch (e) {

      console.log(e);

    } finally {

      setLoading(false);

    }

  }

  if (loading) {

    return (

      <View
        style={{
          flex:1,
          justifyContent:"center",
          alignItems:"center",
        }}
      >

        <ActivityIndicator size="large"/>

      </View>

    );

  }

  return (

    <SafeAreaView style={{flex:1}}>

      <Animated.ScrollView

        showsVerticalScrollIndicator={false}

        contentContainerStyle={{
          padding:20,
          paddingBottom:40,
        }}

        style={{
          opacity:fade,
          transform:[
            {
              translateY:translate
            }
          ]
        }}

      >

        <AppHeader
          title="Dashboard"
          subtitle="Gestão Paroquial"
          icon="grid"
        />

        {/* SALDO */}

        <BalanceCard balance={dashboard.finance.balance} />

        <PrimaryButton

title="Ver Relatório Financeiro"

onPress={()=>

router.push("/reports/financial")

}

/>

        {/* RESUMO */}

        <SectionTitle
          title="Resumo Geral"
        />

        <View

          style={{

            flexDirection:"row",

            flexWrap:"wrap",

            justifyContent:"space-between",

          }}

        >

          <DashboardCard
            title="Membros"
            value={dashboard.summary.members}
            icon="people"
          />

          <DashboardCard
            title="Famílias"
            value={dashboard.summary.families}
            icon="home"
          />

          <DashboardCard
            title="Sacramentos"
            value={dashboard.summary.sacraments}
            icon="ribbon"
          />

          <DashboardCard
            title="Eventos"
            value={dashboard.summary.events}
            icon="calendar"
          />

          <DashboardCard
            title="Grupos"
            value={dashboard.summary.groups}
            icon="people-circle"
          />

          <DashboardCard
            title="Receitas"
            value={`${dashboard.finance.income} MT`}
            icon="wallet"
          />

          <DashboardCard
            title="Despesas"
            value={`${dashboard.finance.expenses} MT`}
            icon="card"
          />

        </View>

        {/* METAS */}

        <SectionTitle
          title="Metas Financeiras"
        />

        {

          dashboard.goals?.map((goal:any)=>(

            <GoalCard

              key={goal.id}

              goal={goal}

            />

          ))

        }

        {/* AÇÕES */}

        <SectionTitle
          title="Ações Rápidas"
        />

        <View

          style={{

            flexDirection:"row",

            flexWrap:"wrap",

            justifyContent:"space-between",

          }}

        >

          <QuickAction

            icon="person-add"

            title="Novo membro"

            onPress={()=>

              router.push("/members/create")

            }

          />

          <QuickAction

            icon="wallet"

            title="Contribuição"

            onPress={()=>

              router.push("/contributions/create")

            }

          />

          <QuickAction

            icon="calendar"

            title="Evento"

            onPress={()=>

              router.push("/events/create")

            }

          />

          <QuickAction

            icon="document-text"

            title="Relatórios"

            onPress={()=>

              router.push("/reports/financial")

            }

          />

        </View>

        {/* PROGRESSO */}

        <SectionTitle
          title="Progresso da Paróquia"
        />

        <ProgressCard
            title={dashboard.parish_progress.title}
            current={dashboard.parish_progress.current}
            target={dashboard.parish_progress.target}
            percent={dashboard.parish_progress.percent}
        />

      </Animated.ScrollView>

    </SafeAreaView>
  );

}
