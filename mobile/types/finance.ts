export type DecimalString = string;

export type FinanceStatus =
  | "positive"
  | "negative"
  | "neutral";


export interface ExpenseCategory {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
  created_at: string;
}


export interface Expense {
  id: number;
  category: number;
  category_name: string;
  description: string;
  amount: DecimalString;
  expense_date: string;
  supplier: string | null;
  invoice_number: string | null;
  created_by: number | null;
  created_at: string;
}


export interface CreateExpenseData {

    description: string;

    amount: number;

    category: number;

    expense_date: string;

    supplier?: string | null;

    invoice_number?: string | null;

}


export interface UpdateExpenseData {

    description?: string;

    amount?: number;

    category?: number;

    expense_date?: string;

    supplier?: string | null;

    invoice_number?: string | null;

}


export interface GoalContribution {
  id: number;
  goal: number;
  amount: DecimalString;
  contributor_name?: string;
  contribution_date?: string;
  created_at?: string;
}


export interface FinancialGoal {
  id: number;
  title: string;
  target_amount: DecimalString;
  current_amount: DecimalString;
  deadline: string | null;
  active: boolean;
  created_at: string;
  created_by: number | null;
  created_by_name: string | null;
  progress: number;
  contributions: GoalContribution[];
}


export interface CreateFinancialGoalData {
  title: string;
  target_amount: number;
  deadline?: string | null;
  active?: boolean;
}


export interface UpdateFinancialGoalData {
  title?: string;
  target_amount?: number;
  deadline?: string | null;
  active?: boolean;
}


export interface CreateGoalContributionData {
  goal: number;
  amount: number;
}


export interface FinancePeriod {
  month: number | null;
  year: number | null;
  label: string;
}


export interface FinanceSummary {
  income: DecimalString;
  expenses: DecimalString;
  balance: DecimalString;
  status: FinanceStatus;
}


export interface FinanceCategory {
  id: number;
  name: string;
  amount: DecimalString;
  percentage: number;
}


export interface ExpenseCategoryInfo {
  id: number;
  name: string;
}


export interface LatestExpense {
  id: number;
  description: string;
  amount: DecimalString;
  category: ExpenseCategoryInfo;
  date: string;
  created_by: string;
}


export interface DashboardMonthlyEvolution {
  month: string;
  income: DecimalString;
  expenses: DecimalString;
}


export interface IncomeVsExpenseChart {
  month: string;
  income: number;
  expenses: number;
}


export interface ExpenseByCategoryChart {
  id: number;
  name: string;
  amount: number;
  percentage: number;
}


export interface GoalProgressChart {
  id: number;
  title: string;
  progress: number;
  current_amount: number;
  target_amount: number;
}


export interface FinanceCharts {
  income_vs_expense: IncomeVsExpenseChart[];
  expense_by_category: ExpenseByCategoryChart[];
  goals_progress: GoalProgressChart[];
}


export interface FinanceDashboard {
  period: FinancePeriod;
  summary: FinanceSummary;
  categories: FinanceCategory[];
  latest_expenses: LatestExpense[];
  monthly_evolution: DashboardMonthlyEvolution[];
  charts: FinanceCharts;
}