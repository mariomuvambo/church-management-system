import api from "./http";

export const getSacraments = async () => {
  const response = await api.get(
    "/sacraments/"
  );

  return response.data;
};

export const getSacrament = async (
  id: number
) => {
  const response = await api.get(
    `/sacraments/${id}/`
  );

  return response.data;
};