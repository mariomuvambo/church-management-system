import api from "./http";

export const getFinancialReport = async () => {

  const response = await api.get(
    "/finance/expenses/dashboard/"
  );

  return response.data;
};