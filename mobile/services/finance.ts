import api from "./http";

// Um só serviço para despesas, categorias, painel e metas.
// Os nomes antigos (getExpenses, getExpense, createExpense, getFinanceDashboard)
// mantêm-se, para os ecrãs que ainda os usam continuarem a funcionar.

// ---------- Tipos ----------

export type ExpenseCategory = { id: number; name: string; description: string | null; active: boolean };

export type Expense = {
    id: number;
    category: number;
    category_name: string;
    description: string;
    amount: string; // decimais chegam como texto: "12000.00"
    expense_date: string;
    supplier: string | null;
    invoice_number: string | null;
    created_by: number | null;
    created_at: string;
};

export type ExpenseInput = {
    category: number;
    description: string;
    amount: string;
    expense_date: string;
    supplier?: string | null;
    invoice_number?: string | null;
};

export type FinanceDashboard = {
    period: { month: number; year: number; label: string };
    summary: { income: string; expenses: string; balance: string; status: string };
    categories: { id: number; name: string; amount: string; percentage: number }[];
    latest_expenses: unknown[];
    monthly_evolution: { month: string; income: string; expenses: string }[];
};

export type GoalContribution = {
    id: number;
    goal: number;
    amount: string;
    contributor_name: string;
    contribution_date: string;
};

export type FinancialGoal = {
    id: number;
    title: string;
    target_amount: string;
    current_amount: string;
    deadline: string | null;
    active: boolean;
    progress: number;
    created_at: string;
    created_by: number | null;
    created_by_name: string | null;
    contributions: GoalContribution[];
};

export type GoalInput = {
    title: string;
    target_amount: string;
    deadline?: string | null;
    active: boolean;
};

const unwrap = <T>(data: T[] | { results: T[] }): T[] => (Array.isArray(data) ? data : data.results);

// ---------- Despesas ----------

export const getExpenses = async (): Promise<Expense[]> => {
    const response = await api.get("/finance/expenses/");
    return unwrap<Expense>(response.data);
};

export const getExpense = async (id: number): Promise<Expense> => {
    const response = await api.get<Expense>(`/finance/expenses/${id}/`);
    return response.data;
};

export const createExpense = async (data: ExpenseInput): Promise<Expense> => {
    const response = await api.post<Expense>("/finance/expenses/", data);
    return response.data;
};

export const updateExpense = async (id: number, data: Partial<ExpenseInput>): Promise<Expense> => {
    const response = await api.patch<Expense>(`/finance/expenses/${id}/`, data);
    return response.data;
};

export const deleteExpense = async (id: number): Promise<void> => {
    await api.delete(`/finance/expenses/${id}/`);
};

export const getExpenseCategories = async (): Promise<ExpenseCategory[]> => {
    const response = await api.get("/finance/categories/");
    return unwrap<ExpenseCategory>(response.data);
};

// ---------- Painel do mês ----------

export const getFinanceDashboard = async (month?: number, year?: number): Promise<FinanceDashboard> => {
    const response = await api.get<FinanceDashboard>("/finance/expenses/dashboard/", {
        params: { month, year },
    });
    return response.data;
};

// ---------- Metas ----------

export const getGoals = async (): Promise<FinancialGoal[]> => {
    const response = await api.get("/finance/goals/");
    return unwrap<FinancialGoal>(response.data);
};

export const getGoal = async (id: number): Promise<FinancialGoal> => {
    const response = await api.get<FinancialGoal>(`/finance/goals/${id}/`);
    return response.data;
};

export const createGoal = async (data: GoalInput): Promise<FinancialGoal> => {
    const response = await api.post<FinancialGoal>("/finance/goals/", data);
    return response.data;
};

export const updateGoal = async (id: number, data: Partial<GoalInput>): Promise<FinancialGoal> => {
    const response = await api.patch<FinancialGoal>(`/finance/goals/${id}/`, data);
    return response.data;
};

export const deleteGoal = async (id: number): Promise<void> => {
    await api.delete(`/finance/goals/${id}/`);
};

export const addGoalContribution = async (data: {
    goal: number;
    amount: string;
    contributor_name?: string;
}): Promise<GoalContribution> => {
    const response = await api.post<GoalContribution>("/finance/goal-contributions/", data);
    return response.data;
};

// ---------- Gestão das categorias de despesa (tesouraria) ----------

export type ExpenseCategoryInput = { name: string; description?: string | null; active?: boolean };

export const createExpenseCategory = async (data: ExpenseCategoryInput): Promise<ExpenseCategory> => {
    const response = await api.post<ExpenseCategory>("/finance/categories/", data);
    return response.data;
};

export const updateExpenseCategory = async (id: number, data: Partial<ExpenseCategoryInput>): Promise<ExpenseCategory> => {
    const response = await api.patch<ExpenseCategory>(`/finance/categories/${id}/`, data);
    return response.data;
};

export const deleteExpenseCategory = async (id: number): Promise<void> => {
    await api.delete(`/finance/categories/${id}/`);
};