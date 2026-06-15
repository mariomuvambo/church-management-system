import api from "./http";

export const getContributions = async () => {
  const response = await api.get(
    "/contributions/"
  );

  return response.data;
};

export const getContribution = async (
  id: string
) => {
  const response = await api.get(
    `/contributions/${id}/`
  );

  return response.data;
};


export const createContribution =
  async (payload: any) => {

    const response =
      await api.post(
        "/contributions/",
        payload
      );

    return response.data;
  };

export const getCategories =
  async () => {

    const response =
      await api.get(
        "/contributions/categories/"
      );

    return response.data;
  };