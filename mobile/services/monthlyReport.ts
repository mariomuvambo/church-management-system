import api from "./http";

export const getMonthlySummary =
  async () => {

    const response =
      await api.get(
        "/finance/expenses/monthly_summary/"
      );

    return response.data;
};