import api from "./http";

export const getGroupDashboard =
  async () => {

    const response =
      await api.get(
        "/groups/dashboard/"
      );

    return response.data;
  };