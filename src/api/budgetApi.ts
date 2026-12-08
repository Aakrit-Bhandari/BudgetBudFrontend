import { apiRequest } from './client';
import type {
  ApiBudget,
  ApiCategory,
  ApiTransaction,
  ApiUser,
  BudgetSpent,
  CreateBudgetRequest,
  CreateCategoryRequest,
  CreateTransactionRequest,
  DayWiseSummary,
  LoginRequest,
  RegisterRequest,
} from './types';

export function register(body: RegisterRequest): Promise<ApiUser> {
  return apiRequest<ApiUser>('/api/v1/user/register', {
    method: 'POST',
    body: JSON.stringify(body),
  }, false);
}

/** Login returns the raw JWT string, not a JSON object. */
export async function login(body: LoginRequest): Promise<string> {
  const token = await apiRequest<string>('/api/v1/user/login', {
    method: 'POST',
    body: JSON.stringify(body),
  }, false);
  const trimmed = token.trim();
  const unquoted = trimmed.startsWith('"') && trimmed.endsWith('"') ? trimmed.slice(1, -1) : trimmed;
  if (!unquoted) throw new Error('Login did not return a token.');
  return unquoted;
}

export function fetchCurrentUser(): Promise<ApiUser> {
  return apiRequest<ApiUser>('/api/v1/user/me');
}

export function listBudgets(): Promise<ApiBudget[]> {
  return apiRequest<ApiBudget[]>('/api/v1/budgets');
}

export function createBudget(body: CreateBudgetRequest): Promise<ApiBudget> {
  return apiRequest<ApiBudget>('/api/v1/budgets', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateBudget(id: number, body: Partial<CreateBudgetRequest>): Promise<ApiBudget> {
  return apiRequest<ApiBudget>(`/api/v1/budgets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function getBudgetSpent(id: number): Promise<BudgetSpent> {
  return apiRequest<BudgetSpent>(`/api/v1/budgets/${id}/spent`);
}

/** Creates a category and attaches it to the budget. */
export function addCategoryToBudget(budgetId: number, body: CreateCategoryRequest): Promise<ApiCategory> {
  return apiRequest<ApiCategory>(`/api/v1/budgets/${budgetId}/addCategory`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function listCategories(): Promise<ApiCategory[]> {
  return apiRequest<ApiCategory[]>('/api/v1/categories');
}

export function createCategory(body: CreateCategoryRequest): Promise<ApiCategory> {
  return apiRequest<ApiCategory>('/api/v1/categories', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateCategory(id: number, body: Partial<CreateCategoryRequest>): Promise<ApiCategory> {
  return apiRequest<ApiCategory>(`/api/v1/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function createTransaction(categoryId: number, body: CreateTransactionRequest): Promise<ApiTransaction> {
  return apiRequest<ApiTransaction>(`/api/v1/transactions?categoryId=${categoryId}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateTransaction(
  id: number,
  body: Partial<CreateTransactionRequest>,
  categoryId?: number,
): Promise<ApiTransaction> {
  const query = categoryId != null ? `?categoryId=${categoryId}` : '';
  return apiRequest<ApiTransaction>(`/api/v1/transactions/${id}${query}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function getDayWise(date: string): Promise<DayWiseSummary> {
  return apiRequest<DayWiseSummary>(`/api/v1/daywise?date=${date}`);
}
