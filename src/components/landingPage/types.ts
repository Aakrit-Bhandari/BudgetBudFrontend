export type FlyingIconKind =
  | 'carrot'
  | 'tomato'
  | 'leaf'
  | 'note'
  | 'coin'
  | 'house'
  | 'car'
  | 'bus'
  | 'fork'
  | 'cup'
  | 'star'
  | 'monitor'
  | 'horn';

export interface Transaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type?: 'INCOME' | 'EXPENSE';
}

export interface BudgetCategory {
  id: string;
  name: string;
  limit: number;
  spent: number;
  transactions: Transaction[];
  burstIcons: FlyingIconKind[];
}

export interface Budget {
  id: string;
  name: string;
  categories: BudgetCategory[];
}

export interface UpcomingFeature {
  id: string;
  name: string;
  description: string;
  hint: string;
  underConstruction: boolean;
}

export type SummaryHighlightIcon = 'bell' | 'clock' | 'check';

export interface SummaryHighlight {
  id: string;
  icon: SummaryHighlightIcon;
  title: string;
  description: string;
}
