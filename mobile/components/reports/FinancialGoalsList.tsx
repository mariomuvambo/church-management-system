import GoalCard from "../cards/GoalCard";

import EmptyState from "../layout/EmptyState";

type Props = {
  goals: any[];
};

export default function FinancialGoalsList({
  goals,
}: Props) {

  if (!goals?.length) {

    return (

      <EmptyState
        title="Nenhuma meta encontrada."
      />

    );

  }

  return (

    <>

      {goals
        .filter((goal) => goal.active)
        .map((goal) => (

          <GoalCard
            key={goal.id}
            goal={goal}
          />

        ))}

    </>

  );

}