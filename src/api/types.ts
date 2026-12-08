/** Shapes returned by the BudgetBud API. Amounts may arrive as numbers or decimal strings. */

export type ApiDate = string | number | number[] | null;

export type TransactionType = 'INCOME' | 'EXPENSE';

export interface ApiUser {
  userName: string;
  email: string;
  userId: number;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ApiTransaction {
  id: number;
  amount: number | string;
  description: string | null;
  type: TransactionType;
  transactionDate: ApiDate;
  createdAt?: ApiDate;
  category?: { id: number; name: string | null } | null;
}

export interface ApiCategory {
  id: number;
  name: string | null;
  totalAllocatedAmount: number | string | null;
  totalAmountUsed: number | string | null;
  transactions: ApiTransaction[] | null;
  createdAt?: ApiDate;
}

export interface ApiBudget {
  id: number;
  budgetName: string | null;
  amount: number | string;
  month: number;
  year: number;
  finishDate: ApiDate;
  createdAt?: ApiDate;
  categories: ApiCategory[] | null;
}

export interface BudgetSpent {
  budgetId: number;
  spent: number | string;
  remaining: number | string;
}

export interface DayWiseSummary {
  date: ApiDate;
  totalIncome: number | string;
  totalExpense: number | string;
  net: number | string;
  transactions: ApiTransaction[] | null;
}

export interface CreateCategoryRequest {
  name: string;
  totalAllocatedAmount: number;
}

export interface CreateBudgetRequest {
  budgetName: string;
  amount: number;
  month: number;
  year: number;
  finishDate: string;
}

export interface CreateTransactionRequest {
  amount: number;
  description: string;
  type: TransactionType;
  transactionDate: string;
}
