import api from "./http";

export const getFinanceDashboard =
  async () => {

    const response =
      await api.get(
        "/finance/expenses/dashboard/"
      );

    return response.data;
  };