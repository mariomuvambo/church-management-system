import api from "./http";

export const getExpenseCategories =
  async () => {

    const response =
      await api.get(
        "/finance/categories/"
      );

    return response.data;
  };