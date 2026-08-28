import api from "./http";

import type {
  FinanceDashboard,
} from "../types/finance";

export async function getFinanceDashboard(
  month?: number,
  year?: number
): Promise<FinanceDashboard> {

  const response = await api.get<FinanceDashboard>(
    "/finance/expenses/dashboard/",
    {
      params: {
        ...(month !== undefined && { month }),
        ...(year !== undefined && { year }),
      },
    }
  );

  return response.data;
}