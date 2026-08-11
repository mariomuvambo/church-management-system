import { useEffect, useState } from "react";

import ListScreen from "../../components/common/ListScreen";

import MemberCard from "../../components/cards/MemberCard";

import {
  getMembers,
  searchMembers,
} from "../../services/members";

type Member = {
  id: number;
  first_name: string;
  last_name: string;
  member_code: string;
  phone: string;
};

export default function MembersScreen() {

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {

    try {

      setLoading(true);

      const data = await getMembers();

      setMembers(data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };

  const handleSearch = async (text: string) => {

    setSearch(text);

    try {

      if (!text.trim()) {

        loadMembers();
        return;

      }

      const data = await searchMembers(text);

      setMembers(data);

    } catch (error) {

      console.log(error);

    }

  };

  return (

    <ListScreen

      title="Membros"

      subtitle="Gestão dos fiéis"

      icon="people"

      loading={loading}

      data={members}

      search={search}

      onSearch={handleSearch}

      searchPlaceholder="Pesquisar membro..."

      emptyTitle="Nenhum membro encontrado"

      emptySubtitle="Não existem membros cadastrados."

      emptyIcon="people-outline"

      keyExtractor={(item) => item.id.toString()}

      renderItem={({ item }) => (

        <MemberCard

          member={item}

        />

      )}

    />

  );

}