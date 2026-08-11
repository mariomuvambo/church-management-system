import { ReactNode } from "react";
import { FlatList } from "react-native";

import PageContainer from "../layout/PageContainer";
import AppHeader from "../layout/AppHeader";
import SearchInput from "../forms/SearchInput";
import LoadingScreen from "../layout/LoadingScreen";
import EmptyState from "../layout/EmptyState";
import PrimaryButton from "../forms/PrimaryButton";

type Props<T> = {

    title: string;
    subtitle?: string;
    icon: any;

    data: T[];

    loading: boolean;

    search: string;

    onSearch: (text: string) => void;

    renderItem: any;

    emptyTitle?: string;
    emptySubtitle?: string;

    headerComponent?: ReactNode;

    createButtonTitle?: string;

    onCreate?: () => void;

};

export default function CrudScreen<T>({

    title,
    subtitle,
    icon,

    data,

    loading,

    search,

    onSearch,

    renderItem,

    headerComponent,

    emptyTitle = "Nenhum registo encontrado",
    emptySubtitle = "Ainda não existem dados.",

    createButtonTitle,

    onCreate,

}: Props<T>) {

    if (loading) {

        return <LoadingScreen />;

    }

    return (

        <PageContainer>

            <AppHeader

                title={title}

                subtitle={subtitle}

                icon={icon}

            />

            {headerComponent}

            <SearchInput

                placeholder={`Pesquisar ${title.toLowerCase()}...`}

                value={search}

                onChangeText={onSearch}

            />

            {createButtonTitle && onCreate && (

                <PrimaryButton

                    title={createButtonTitle}

                    onPress={onCreate}

                />

            )}

            <FlatList

                data={data}

                keyExtractor={(item: any) => item.id.toString()}

                renderItem={renderItem}

                ListEmptyComponent={

                    <EmptyState

                        title={emptyTitle}

                        subtitle={emptySubtitle}

                    />

                }

                showsVerticalScrollIndicator={false}

                contentContainerStyle={{

                    paddingBottom: 30,

                    flexGrow: 1,

                }}

            />

        </PageContainer>

    );

}