import { router } from "expo-router";

import MemberForm from "../../components/forms/MemberForm";
import MemberFormScreen from "../../components/members/MemberFormScreen";
import { createMember } from "../../services/members";

export default function CreateMemberScreen() {
    return (
        <MemberFormScreen
            title="Novo membro"
            subtitle="O código do membro é gerado automaticamente"
        >
            {({ setDirty }) => (
                <MemberForm
                    submitLabel="Registar membro"
                    onDirtyChange={setDirty}
                    onSubmit={async (data) => {
                        const created = await createMember(data);
                        setDirty(false);
                        // Substitui o formulário pelo perfil: o "voltar" leva à lista
                        router.replace(`/members/${created.id}`);
                    }}
                />
            )}
        </MemberFormScreen>
    );
}
