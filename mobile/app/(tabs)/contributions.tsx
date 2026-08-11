import {
    useEffect,
    useState
} from "react";


import {
    FlatList
} from "react-native";


import PageContainer from "../../components/layout/PageContainer";

import AppHeader from "../../components/layout/AppHeader";

import LoadingScreen from "../../components/layout/LoadingScreen";

import EmptyState from "../../components/layout/EmptyState";

import PrimaryButton from "../../components/forms/PrimaryButton";


import DashboardGrid from "@/components/common/DashboardGrid";

import DashboardCard from "../../components/cards/DashboardCard";

import CategoryStats from "../../components/dashboard/CategoryStats";

import ContributionCard from "../../components/cards/ContributionCard";


import {
    getContributions
} from "../../services/contributions";


import {
    getContributionDashboard
} from "../../services/contributionDashboard";


import { router } from "expo-router";



export default function ContributionsScreen() {


    const [loading, setLoading] = useState(true);


    const [stats, setStats] = useState<any>(null);


    const [contributions, setContributions] = useState<any[]>([]);



    useEffect(() => {

        loadData();

    }, []);



    const loadData = async () => {


        try {


            const dashboard =
                await getContributionDashboard();


            const data =
                await getContributions();



            setStats(dashboard);

            setContributions(data);



        }

        finally {

            setLoading(false);

        }


    };



    if (loading)

        return <LoadingScreen />;



    return (


        <PageContainer>



            <AppHeader

                title="Contribuições"

                subtitle="Ofertas e Dízimos"

                icon="wallet"

            />



            <PrimaryButton

                title="Nova Contribuição"

                onPress={() =>


                    router.push(
                        "/contributions/create"
                    )


                }

            />



            {
                stats &&

                <>


                    <DashboardGrid>


                        <DashboardCard

                            title="Total"

                            value={`${stats.total_contributions} MT`}

                            icon="wallet"

                        />


                        <DashboardCard

                            title="Este mês"

                            value={`${stats.this_month} MT`}

                            icon="calendar"

                        />


                        <DashboardCard

                            title="Contribuintes"

                            value={stats.contributors}

                            icon="people"

                        />



                    </DashboardGrid>



                    <CategoryStats

                        items={stats.by_category}

                    />


                </>

            }



            <FlatList


                data={contributions}


                keyExtractor={
                    item => item.id.toString()
                }



                renderItem={({ item }) => (


                    <ContributionCard

                        contribution={item}

                    />


                )}



                ListEmptyComponent={


                    <EmptyState

                        title="Nenhuma contribuição encontrada"

                        subtitle="Registe ofertas ou dízimos da comunidade"

                    />


                }


            />



        </PageContainer>


    );


}