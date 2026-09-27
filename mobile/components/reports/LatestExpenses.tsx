import EmptyState from "../layout/EmptyState";

import ExpenseItem from "../finance/ExpenseItem";

type Props = {
  expenses: any[];
};

export default function LatestExpenses({
  expenses,
}: Props) {

  if (!expenses?.length) {

    return (

      <EmptyState
        title="Nenhuma despesa encontrada."
      />

    );

  }

  return (

    <>

      {expenses.map((expense) => (

        <ExpenseItem
          key={expense.id}
          expense={expense}
        />

      ))}

    </>

  );

}