import api from "./http";

export const getContributionCategories =
  async () => {

    const response =
      await api.get(
        "/contributions/categories/"
      );

    return response.data;
  };