import { ReactNode } from "react";
import { FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PageContainer from "../layout/PageContainer";
import AppHeader from "../layout/AppHeader";
import SearchInput from "../forms/SearchInput";
import LoadingScreen from "../layout/LoadingScreen";
import EmptyState from "../layout/EmptyState";
import PrimaryButton from "../forms/PrimaryButton";

type Props<T> = {
  title: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;

  data: T[];

  search?: string;
  onSearch?: (text: string) => void | Promise<void>;
  searchPlaceholder?: string;

  emptyTitle?: string;
  emptySubtitle?: string;
  emptyIcon?: string;

  keyExtractor?: (item: T) => string;
  renderItem: ({ item }: { item: T }) => React.ReactElement;

  headerComponent?: React.ReactNode;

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

    searchPlaceholder,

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

           {search !== undefined && onSearch && (
            <SearchInput
                value={search}
                onChangeText={onSearch}
                placeholder={searchPlaceholder || "Pesquisar..."}
            />
            )}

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