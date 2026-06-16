import api from "./http";

export const getFinancialReport = async () => {

  const response = await api.get(
    "/contributions/dashboard/"
  );

  return response.data;
};