import type { Budget, BudgetCategory, FlyingIconKind, Transaction } from '../components/landingPage/types';
import { formatApiDate } from '../utils/dates';
import type { ApiBudget, ApiCategory, ApiTransaction } from './types';

const BURST_SETS: FlyingIconKind[][] = [
  ['carrot', 'tomato', 'leaf'],
  ['note', 'coin', 'house'],
  ['car', 'bus', 'coin'],
  ['fork', 'cup', 'star'],
  ['monitor', 'horn', 'coin'],
];

export function asNumber(value: number | string | null | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function toUiTransaction(transaction: ApiTransaction): Transaction {
  return {
    id: String(transaction.id),
    title: transaction.description?.trim() || 'Transaction',
    date: formatApiDate(transaction.transactionDate),
    amount: asNumber(transaction.amount),
    type: transaction.type,
  };
}

function toUiCategory(category: ApiCategory, index: number): BudgetCategory {
  return {
    id: String(category.id),
    name: category.name?.trim() || 'Category',
    limit: asNumber(category.totalAllocatedAmount),
    spent: asNumber(category.totalAmountUsed),
    transactions: (category.transactions ?? []).map(toUiTransaction),
    burstIcons: BURST_SETS[index % BURST_SETS.length],
  };
}

/** Turns API budgets into the shape the existing budget cards already render. Category transactions prefer the fuller category list. */
export function toUiBudgets(budgets: ApiBudget[], categories: ApiCategory[]): Budget[] {
  const byId = new Map(categories.map((category) => [category.id, category]));

  return budgets.map((budget) => ({
    id: String(budget.id),
    name: budget.budgetName?.trim() || 'Budget',
    categories: (budget.categories ?? []).map((category, index) => toUiCategory(byId.get(category.id) ?? category, index)),
  }));
}
