import React from "react";

import {
    FlatList,
    View,
} from "react-native";

import PageContainer from "../layout/PageContainer";
import AppHeader from "../layout/AppHeader";
import SearchInput from "../forms/SearchInput";
import EmptyState from "../layout/EmptyState";

type Props = {

    title: string;

    subtitle?: string;

    icon: any;

    data: any[];

    search: string;

    onSearch: (text: string) => void;

    renderItem: any;

    headerComponent?: React.ReactNode;

    emptyTitle?: string;

    emptySubtitle?: string;

};

export default function ListScreen({

    title,

    subtitle,

    icon,

    data,

    search,

    onSearch,

    renderItem,

    headerComponent,

    emptyTitle = "Nenhum registo encontrado",

    emptySubtitle,

}: Props) {

    return (

        <PageContainer>

            <FlatList

                data={data}

                keyExtractor={(item) => item.id.toString()}

                renderItem={renderItem}

                showsVerticalScrollIndicator={false}

                contentContainerStyle={{
                    paddingBottom: 30,
                }}

                ListHeaderComponent={

                    <>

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

                    </>

                }

                ListEmptyComponent={

                    <EmptyState

                        title={emptyTitle}

                        subtitle={emptySubtitle}

                    />

                }

            />

        </PageContainer>

    );

}