import type { UpcomingFeature } from '../types';

export const upcomingFeatures: UpcomingFeature[] = [
  {
    id: 'daywise-summary',
    name: 'Daywise summary',
    description: 'See your spending and income for each day of the month.',
    hint: 'See where your money is going daily.',
    underConstruction:true,
  },
  {
    id: 'split-with-friends',
    name: 'Split with friends',
    description: 'Share a bill or a trip budget and see who owes what.',
    hint: 'Sharing is caring.',
    underConstruction:false,
  },
  {
    id: 'receipt-scanner',
    name: 'Receipt scanner',
    description: 'Snap a receipt and the transaction fills itself in.',
    hint: 'Paper, meet pixels.',
    underConstruction:false,
  },
  {
    id: 'savings-goals',
    name: 'Savings goals',
    description: 'Set a target, and watch the progress build day by day.',
    hint: 'Dream a little bigger.',
    underConstruction:false,
  },
  {
    id: 'spending-forecast',
    name: 'Spending forecast',
    description: 'See where your month is heading before it gets there.',
    hint: 'A peek into the future.',
    underConstruction:false,
  },
  {
    id: 'smart-nudges',
    name: 'Smart nudges',
    description: 'Friendly taps when a category is running hot.',
    hint: 'A gentle tap on the shoulder.',
    underConstruction:false,
  },
];
