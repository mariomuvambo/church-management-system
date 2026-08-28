import type { DecimalString } from "./finance";

export interface ReportSummary {
    income: number;
    expenses: number;
    balance: number;
}

export interface ReportMonthlyEvolution {
    month: string;
    income: number;
    expenses: number;
}

export interface FinancialReport {
    summary: ReportSummary;
    monthly_evolution: ReportMonthlyEvolution[];
}

export interface FinancialIncomeDetail {
    id: number;
    contribution_date: string;
    amount: DecimalString;
    member_name: string;
    category_name: string;
    payment_method: string;
    receipt_number: string;
}

export interface FinancialExpenseDetail {
    id: number;
    expense_date: string;
    description: string;
    amount: DecimalString;
    category_name: string;
    supplier: string | null;
    invoice_number: string | null;
}

export interface FinancialCategoryTotal {
    category: string;
    total: number;
    transactions: number;
}

export interface FinancialReportDetails {
    income: FinancialIncomeDetail[];
    expenses: FinancialExpenseDetail[];
    income_by_category: FinancialCategoryTotal[];
    expenses_by_category: FinancialCategoryTotal[];
}


export interface ReportFilters {
  start_date?: string;
  end_date?: string;
}


export interface ReportSummary {
  income: number;
  expenses: number;
  balance: number;
}


export interface ReportMonthlyEvolution {
  month: string;
  income: number;
  expenses: number;
}


export interface FinancialReport {
  summary: ReportSummary;
  monthly_evolution: ReportMonthlyEvolution[];
}


export interface FinancialIncomeDetail {
  id: number;
  contribution_date: string;
  amount: string;
  member_name: string;
  category_name: string;
  payment_method: string;
  receipt_number: string;
}


export interface FinancialExpenseDetail {
  id: number;
  expense_date: string;
  description: string;
  amount: string;
  category_name: string;
  supplier: string | null;
  invoice_number: string | null;
}


export interface FinancialCategoryTotal {
  category: string;
  total: number;
  transactions: number;
}


export interface FinancialReportDetails {
  income: FinancialIncomeDetail[];
  expenses: FinancialExpenseDetail[];
  income_by_category: FinancialCategoryTotal[];
  expenses_by_category: FinancialCategoryTotal[];
}