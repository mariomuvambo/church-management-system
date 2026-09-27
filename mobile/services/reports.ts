import api from "./http";

import type {
  FinancialReport,
  FinancialReportDetails,
  ReportFilters,
} from "../types/reports";


function buildReportParams(
  filters: ReportFilters
) {
  return {
    ...(filters.start_date && {
      start_date: filters.start_date,
    }),

    ...(filters.end_date && {
      end_date: filters.end_date,
    }),
  };
}


export async function getFinancialReport(
  startDate?: string,
  endDate?: string
): Promise<FinancialReport> {

  const response = await api.get<FinancialReport>(
    "/finance/reports/",
    {
      params: buildReportParams({
        start_date: startDate,
        end_date: endDate,
      }),
    }
  );

  return response.data;
}


export async function getFinancialReportDetails(
  filters: ReportFilters = {}
): Promise<FinancialReportDetails> {

  const response =
    await api.get<FinancialReportDetails>(
      "/finance/reports/details/",
      {
        params: buildReportParams(filters),
      }
    );

  return response.data;
}