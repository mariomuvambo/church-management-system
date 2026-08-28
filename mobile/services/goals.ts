import api from "./http";

import type {
  FinancialGoal,
  CreateFinancialGoalData,
  UpdateFinancialGoalData,
  GoalContribution,
  CreateGoalContributionData,
} from "../types/finance";

export async function getGoals(): Promise<FinancialGoal[]> {

  const response = await api.get<FinancialGoal[]>(
    "/finance/goals/"
  );

  return response.data;
}

export async function getGoalById(
  id: number
): Promise<FinancialGoal> {

  const response = await api.get<FinancialGoal>(
    `/finance/goals/${id}/`
  );

  return response.data;
}

export async function createGoal(
  data: CreateFinancialGoalData
): Promise<FinancialGoal> {

  const response = await api.post<FinancialGoal>(
    "/finance/goals/",
    data
  );

  return response.data;
}

export async function updateGoal(
  id: number,
  data: UpdateFinancialGoalData
): Promise<FinancialGoal> {

  const response = await api.patch<FinancialGoal>(
    `/finance/goals/${id}/`,
    data
  );

  return response.data;
}

export async function deleteGoal(
  id: number
): Promise<void> {

  await api.delete(
    `/finance/goals/${id}/`
  );
}

export async function createGoalContribution(
  data: CreateGoalContributionData
): Promise<GoalContribution> {

  const response = await api.post<GoalContribution>(
    "/finance/goal-contributions/",
    data
  );

  return response.data;
}