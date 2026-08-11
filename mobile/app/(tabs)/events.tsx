import { useEffect, useState } from "react";

import ListScreen from "../../components/common/ListScreen";

import DashboardGrid from "../../components/common/DashboardGrid";

import DashboardCard from "../../components/cards/DashboardCard";

import SectionTitle from "../../components/layout/SectionTitle";

import EventCard from "../../components/cards/EventCard";

import LoadingScreen from "../../components/layout/LoadingScreen";

import {
    getEvents,
    searchEvents,
} from "../../services/events";

import {
    getEventDashboard,
} from "../../services/eventDashboard";
import CrudScreen from "@/components/common/CrudScreen";

export default function EventsScreen() {

    const [events, setEvents] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {

        try {

            setLoading(true);

            const dashboard = await getEventDashboard();
            const data = await getEvents();

            setStats(dashboard);
            setEvents(data);

        } catch (error) {

            console.log(error);

        } finally {

            setLoading(false);

        }

    };

    const handleSearch = async (text: string) => {

        setSearch(text);

        if (!text.trim()) {

            loadEvents();
            return;

        }

        try {

            const data = await searchEvents(text);

            setEvents(data);

        } catch (error) {

            console.log(error);

        }

    };

    if (loading) {

        return <LoadingScreen />;

    }

   return (

    <CrudScreen

        title="Eventos"

        subtitle="Agenda Paroquial"

        icon="calendar"

        loading={loading}

        data={events}

        search={search}

        onSearch={handleSearch}

        headerComponent={

            stats && (

                <>

                    <SectionTitle

                        title="Dashboard"

                    />

                    <DashboardGrid>

                        <DashboardCard
                            title="Eventos"
                            value={stats.events}
                            icon="calendar"
                        />

                        <DashboardCard
                            title="Participantes"
                            value={stats.participants}
                            icon="people"
                        />

                        <DashboardCard
                            title="Presença"
                            value={`${stats.attendance_rate}%`}
                            icon="checkmark-circle"
                        />

                    </DashboardGrid>

                </>

            )

        }

        createButtonTitle="Novo Evento"

        onCreate={() => router.push("/events/create")}

        renderItem={({ item }) => (

            <EventCard

                event={item}

            />

        )}

    />

);

}