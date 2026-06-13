import api from "./http";

export const getSacramentDashboard =
  async () => {

    const response =
      await api.get(
        "/sacraments/dashboard/"
      );

    return response.data;
};