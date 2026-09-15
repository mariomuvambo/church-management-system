import api from "./http";

export const getGroups = async () => {
  const response = await api.get(
    "/groups/"
  );

  return response.data;
};

export const getGroup = async (
  id: number
) => {
  const response = await api.get(
    `/groups/${id}/`
  );

  return response.data;
};

export const createGroup = async (
  data: {
    name: string;
    description?: string;
    active?: boolean;
  }
) => {
  const response = await api.post(
    "/groups/",
    data
  );

  return response.data;
};

export const updateGroup = async (
  id: number,
  data: {
    name?: string;
    description?: string;
    active?: boolean;
  }
) => {
  const response = await api.patch(
    `/groups/${id}/`,
    data
  );

  return response.data;
};

export const deleteGroup = async (
  id: number
) => {
  const response = await api.delete(
    `/groups/${id}/`
  );

  return response.data;
};