export interface CalendarBudget {
  id: string;
  name: string;
  startMonth: number;
  endMonth: number;
  color: string;
}

export interface BudgetCalendarProps {
  year: number;
  budgets: CalendarBudget[];
}

export interface BandSegment {
  budgetId: string;
  color: string;
  top: number;
  left: number;
  width: number;
  roundStart: boolean;
  roundEnd: boolean;
}
