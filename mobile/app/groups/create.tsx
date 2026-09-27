import { router } from "expo-router";

import GroupForm from "../../components/groups/GroupForm";
import MemberFormScreen from "../../components/members/MemberFormScreen";
import { createGroup } from "../../services/groups";

export default function CreateGroupScreen() {
    return (
        <MemberFormScreen
            title="Novo grupo"
            subtitle="Movimento, pastoral ou ministério"
            blockedText="Só a secretaria, o padre ou um administrador pode criar grupos."
        >
            {({ setDirty }) => (
                <GroupForm
                    submitLabel="Criar grupo"
                    onDirtyChange={setDirty}
                    onSubmit={async (data) => {
                        const created = await createGroup(data);
                        setDirty(false);
                        router.replace(`/groups/${created.id}`);
                    }}
                />
            )}
        </MemberFormScreen>
    );
}