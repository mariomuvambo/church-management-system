import api from "./http";

export const getExpenses =
  async () => {

    const response =
      await api.get(
        "/finance/expenses/"
      );

    return response.data;
  };

export const getExpense =
  async (id: number) => {

    const response =
      await api.get(
        `/finance/expenses/${id}/`
      );

    return response.data;
  };

export const createExpense =
  async (data: any) => {

    const response =
      await api.post(
        "/finance/expenses/",
        data
      );

    return response.data;
  };




export const updateExpense = async (id: number, data: any) => {
  const response = await api.patch(
    `/finance/expenses/${id}/`,
    data
  );
  return response.data;
};

export const deleteExpense = async (id: number) => {
  const response = await api.delete(
    `/finance/expenses/${id}/`
  );
  return response.data;
};