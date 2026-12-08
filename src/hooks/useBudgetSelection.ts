import { useState } from 'react';
import type { Budget, BudgetCategory } from '../components/landingPage/types';

export function useBudgetSelection(budgets: Budget[]) {
  const [budgetIndex, setBudgetIndex] = useState(0);
  const [categoryIndex, setCategoryIndex] = useState(0);

  const boundedBudgetIndex = budgets.length === 0 ? 0 : Math.min(budgetIndex, budgets.length - 1);
  const budget: Budget | undefined = budgets.length === 0 ? undefined : budgets[boundedBudgetIndex];
  const categories = budget?.categories ?? [];
  const boundedCategoryIndex = categories.length === 0 ? 0 : Math.min(categoryIndex, categories.length - 1);
  const category: BudgetCategory | undefined = categories.length === 0 ? undefined : categories[boundedCategoryIndex];

  const selectBudget = (index: number) => {
    setBudgetIndex(index);
    setCategoryIndex(0);
  };

  return {
    budget,
    category,
    budgetIndex: boundedBudgetIndex,
    categoryIndex: boundedCategoryIndex,
    selectBudget,
    selectCategory: setCategoryIndex,
  };
}
