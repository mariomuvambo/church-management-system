import api from "./http";

export const createGoalContribution =
  async (data: {
    goal: number;
    amount: number;
    contributor_name?: string;
  }) => {

    const response =
      await api.post(
        "/finance/goal-contributions/",
        data
      );

    return response.data;
  };