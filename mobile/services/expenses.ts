import api from "./http";

import type {
  Expense,
  CreateExpenseData,
  UpdateExpenseData,
} from "../types/finance";

export async function getExpenses(): Promise<Expense[]> {

  const response = await api.get<Expense[]>(
    "/finance/expenses/"
  );

  return response.data;
}

export async function getExpense(
  id: number
): Promise<Expense> {

  const response = await api.get<Expense>(
    `/finance/expenses/${id}/`
  );

  return response.data;
}

export async function createExpense(
  data: CreateExpenseData
): Promise<Expense> {

  const response = await api.post<Expense>(
    "/finance/expenses/",
    data
  );

  return response.data;
}

export async function updateExpense(
  id: number,
  data: UpdateExpenseData
): Promise<Expense> {

  const response = await api.patch<Expense>(
    `/finance/expenses/${id}/`,
    data
  );

  return response.data;
}

export async function deleteExpense(
  id: number
): Promise<void> {

  await api.delete(
    `/finance/expenses/${id}/`
  );
}