import { router } from "expo-router";

import EventForm from "../../components/events/EventForm";
import MemberFormScreen from "../../components/members/MemberFormScreen";
import { createEvent } from "../../services/events";

export default function CreateEventScreen() {
    return (
        <MemberFormScreen
            title="Novo evento"
            subtitle="A comunidade recebe um aviso"
            blockedText="Só a secretaria, o padre ou um administrador pode criar eventos."
        >
            {({ setDirty }) => (
                <EventForm
                    submitLabel="Criar evento"
                    onDirtyChange={setDirty}
                    onSubmit={async (data) => {
                        const created = await createEvent(data);
                        setDirty(false);
                        router.replace(`/events/${created.id}`);
                    }}
                />
            )}
        </MemberFormScreen>
    );
}
