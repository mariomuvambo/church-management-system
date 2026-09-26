import { router, useLocalSearchParams } from "expo-router";

import ContributionForm from "../../components/contributions/ContributionForm";
import MemberFormScreen from "../../components/members/MemberFormScreen";
import { createContribution } from "../../services/contributions";
import { canSeeFinance } from "../../utils/permissions";

// Aceita ?member=3&name=…&code=… para vir já com o membro escolhido
export default function CreateContributionScreen() {
    const params = useLocalSearchParams<{ member?: string; name?: string; code?: string }>();
    const preset =
        params.member && params.name
            ? { id: Number(params.member), full_name: params.name, member_code: params.code ?? "" }
            : null;

    return (
        <MemberFormScreen
            title="Nova contribuição"
            subtitle="O recibo é gerado automaticamente"
            canAccess={canSeeFinance}
            blockedText="Só a tesouraria, o padre ou um administrador pode registar contribuições."
        >
            {({ setDirty }) => (
                <ContributionForm
                    presetMember={preset}
                    submitLabel="Registar contribuição"
                    onDirtyChange={setDirty}
                    onSubmit={async (data) => {
                        const created = await createContribution(data);
                        setDirty(false);
                        router.replace(`/contributions/${created.id}`);
                    }}
                />
            )}
        </MemberFormScreen>
    );
}