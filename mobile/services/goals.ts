import api from "./http";

export const getGoals = async () => {

  const response =
    await api.get(
      "/finance/goals/"
    );

  return response.data;
};

export const getGoalById = async (
  id: number
  ) => {
    const response = await api.get(
      `/finance/goals/${id}/`
    );

    return response.data;
};


export const createGoal = async (
  data: any
) => {

  const response =
    await api.post(
      "/finance/goals/",
      data
    );

  return response.data;
};

export const updateGoal = async (
  id: number,
  data: any
) => {

  const response =
    await api.patch(
      `/finance/goals/${id}/`,
      data
    );

  return response.data;
};

export const deleteGoal = async (
  id: number
) => {

  await api.delete(
    `/finance/goals/${id}/`
  );
};
