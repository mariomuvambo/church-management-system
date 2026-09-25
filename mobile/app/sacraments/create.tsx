import { router, useLocalSearchParams } from "expo-router";

import SacramentForm from "../../components/sacraments/SacramentForm";
import MemberFormScreen from "../../components/members/MemberFormScreen";
import { createSacrament } from "../../services/sacraments";

// Aceita ?member=3&name=Ana%20Machava&code=MEM0003 para vir já com o membro escolhido
export default function CreateSacramentScreen() {
    const params = useLocalSearchParams<{ member?: string; name?: string; code?: string }>();
    const preset =
        params.member && params.name
            ? { id: Number(params.member), full_name: params.name, member_code: params.code ?? "" }
            : null;

    return (
        <MemberFormScreen
            title="Novo sacramento"
            subtitle="Registo no livro da paróquia"
            blockedText="Só a secretaria, o padre ou um administrador pode registar sacramentos."
        >
            {({ setDirty }) => (
                <SacramentForm
                    presetMember={preset}
                    submitLabel="Registar sacramento"
                    onDirtyChange={setDirty}
                    onSubmit={async (data) => {
                        const created = await createSacrament(data);
                        setDirty(false);
                        router.replace(`/sacraments/${created.id}`);
                    }}
                />
            )}
        </MemberFormScreen>
    );
}
