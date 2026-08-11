import { useEffect, useState } from "react";

import CrudScreen from "../../components/common/CrudScreen";

import SectionTitle from "../../components/layout/SectionTitle";

import DashboardGrid from "../../components/common/DashboardGrid";

import DashboardCard from "../../components/cards/DashboardCard";

import PrimaryButton from "../../components/forms/PrimaryButton";

import FinanceCard from "../../components/cards/FinanceCard";

import { router } from "expo-router";

import { getExpenses } from "../../services/expenses";
import { getFinanceDashboard } from "../../services/financeDashboard";

export default function FinanceScreen() {

    const [expenses, setExpenses] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {

        try {

            const dashboard = await getFinanceDashboard();
            const data = await getExpenses();

            setStats(dashboard);
            setExpenses(data);

        } finally {

            setLoading(false);

        }

    }

    return (

        <CrudScreen

            loading={loading}

            title="Finanças"

            subtitle="Gestão Financeira"

            icon="wallet"

            data={expenses}

            emptyTitle="Nenhuma despesa"

            emptySubtitle="Ainda não existem despesas registadas."

            renderItem={({ item }) => (

                <FinanceCard expense={item} />

            )}

            headerComponent={

                <>

                    {stats && (

                        <>

                            <SectionTitle
                                title="Resumo Financeiro"
                            />

                            <DashboardGrid>

                                <DashboardCard
                                    title="Receita"
                                    value={`${stats.income} MT`}
                                    icon="cash"
                                    color="#16a34a"
                                />

                                <DashboardCard
                                    title="Despesas"
                                    value={`${stats.expenses} MT`}
                                    icon="card"
                                    color="#dc2626"
                                />

                                <DashboardCard
                                    title="Saldo"
                                    value={`${stats.balance} MT`}
                                    icon="wallet"
                                />

                            </DashboardGrid>

                        </>

                    )}

                    <PrimaryButton

                        title="Nova Despesa"

                        onPress={() =>
                            router.push("/finance/create")
                        }

                    />

                </>

            }

        />

    );

}