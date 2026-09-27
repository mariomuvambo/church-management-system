import { router } from "expo-router";

import GoalForm from "../../../components/finance/GoalForm";
import MemberFormScreen from "../../../components/members/MemberFormScreen";
import { createGoal } from "../../../services/finance";
import { canSeeFinance } from "../../../utils/permissions";

export default function CreateGoalScreen() {
    return (
        <MemberFormScreen
            title="Nova meta"
            subtitle="Um objetivo para a comunidade juntar"
            canAccess={canSeeFinance}
            blockedText="Só a tesouraria, o padre ou um administrador pode criar metas."
        >
            {({ setDirty }) => (
                <GoalForm
                    submitLabel="Criar meta"
                    onDirtyChange={setDirty}
                    onSubmit={async (data) => {
                        const created = await createGoal(data);
                        setDirty(false);
                        router.replace(`/finance/goals/${created.id}`);
                    }}
                />
            )}
        </MemberFormScreen>
    );
}