import api from "./http";

export const getMembers =
  async () => {

    const response =
      await api.get(
        "/members/"
      );

    return response.data;
};

export const searchMembers = async (search: string) => {
    const response = await api.get(
        `/members/?search=${encodeURIComponent(search)}`
    );

    return response.data;
};


export const getMember = async (id: number) => {
  const response = await api.get(`/members/${id}/`);
  return response.data;
};

export const getMemberSacraments = async (id: number) => {
  const response = await api.get(`/members/${id}/sacraments/`);
  return response.data;
};


export const deleteMember = async (id: number) => {
  const response = await api.delete(`/members/${id}/`);
  return response.data;
};

