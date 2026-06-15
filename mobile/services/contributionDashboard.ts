import api from "./http";

export const getContributionDashboard =
  async () => {

    const response =
      await api.get(
        "/contributions/dashboard/"
      );

    return response.data;
  };