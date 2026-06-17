import api from "./http";

export const getGroups =
  async () => {

    const response =
      await api.get(
        "/groups/"
      );

    return response.data;
  };

export const getGroup =
  async (id: number) => {

    const response =
      await api.get(
        `/groups/${id}/`
      );

    return response.data;
  };