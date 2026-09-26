import { router } from "expo-router";

import ExpenseForm from "../../components/finance/ExpenseForm";
import MemberFormScreen from "../../components/members/MemberFormScreen";
import { createExpense } from "../../services/finance";
import { canSeeFinance } from "../../utils/permissions";

export default function CreateExpenseScreen() {
    return (
        <MemberFormScreen
            title="Nova despesa"
            subtitle="Guarde o comprovativo em papel"
            canAccess={canSeeFinance}
            blockedText="Só a tesouraria, o padre ou um administrador pode registar despesas."
        >
            {({ setDirty }) => (
                <ExpenseForm
                    submitLabel="Registar despesa"
                    onDirtyChange={setDirty}
                    onSubmit={async (data) => {
                        const created = await createExpense(data);
                        setDirty(false);
                        router.replace(`/finance/${created.id}`);
                    }}
                />
            )}
        </MemberFormScreen>
    );
}