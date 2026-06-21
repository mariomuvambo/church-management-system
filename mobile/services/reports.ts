import api from "./http";

export const getFinancialReport = async (
  month?: number,
  year?: number
) => {

  let url =
    "/finance/expenses/dashboard/";

  if (month && year) {
    url += `?month=${month}&year=${year}`;
  }

  const response =
    await api.get(url);

  return response.data;
};