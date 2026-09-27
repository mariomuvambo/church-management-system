import BalanceCard from "../cards/BalanceCard";
import DashboardCard from "../cards/DashboardCard";

type Props = {
  income: number;
  expenses: number;
  balance: number;
};

export default function ReportSummary({
  income,
  expenses,
  balance,
}: Props) {
  return (
    <>
      <BalanceCard balance={balance} />

      <DashboardCard
        title="Receita"
        value={`${income} MT`}
        icon="wallet"
      />

      <DashboardCard
        title="Despesas"
        value={`${expenses} MT`}
        icon="card"
      />
    </>
  );
}