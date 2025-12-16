import { Member, Category } from './types';

export const MEMBERS: Member[] = [
  { id: 'm1', name: 'Pranav', role: 'Earner', avatar: '👨‍💼' },
  { id: 'm2', name: 'Priti', role: 'Earner', avatar: '👩‍💼' },
  { id: 'm3', name: 'Diyan', role: 'Dependent', avatar: '👦' },
];

export const INCOME_CATEGORIES: Category[] = [
  'Salary', 'Bonus', 'Freelance', 'Dividends'
];

export const EXPENSE_CATEGORIES: Category[] = [
  'Groceries', 'Rent', 'Utilities', 'School', 'Insurance', 'Medical', 'Travel', 'Entertainment', 'Miscellaneous'
];

export const INITIAL_DATA = {
  transactions: [
    { id: 't1', date: '2023-10-01', type: 'income', amount: 5000, category: 'Salary', description: 'Pranav Salary', memberId: 'm1' },
    { id: 't2', date: '2023-10-01', type: 'income', amount: 4800, category: 'Salary', description: 'Priti Salary', memberId: 'm2' },
    { id: 't3', date: '2023-10-05', type: 'expense', amount: 1500, category: 'Rent', description: 'October Rent', memberId: 'm1' },
    { id: 't4', date: '2023-10-06', type: 'expense', amount: 300, category: 'Groceries', description: 'Weekly run', memberId: 'm2' },
    { id: 't5', date: '2023-10-10', type: 'expense', amount: 200, category: 'School', description: 'Books for Diyan', memberId: 'm3' },
  ] as any[],
  investments: [
    { id: 'i1', symbol: 'AAPL', name: 'Apple Inc.', type: 'Stock', quantity: 10, investedAmount: 1500, currentPrice: 175, lastUpdated: '2023-10-25' },
    { id: 'i2', symbol: 'BTC', name: 'Bitcoin', type: 'Crypto', quantity: 0.05, investedAmount: 1200, currentPrice: 34000, lastUpdated: '2023-10-25' },
  ] as any[],
  creditCards: [
    { id: 'c1', name: 'Chase Sapphire', limit: 10000, currentBalance: 1250, dueDate: 15, minDue: 35, apr: 18.99 },
    { id: 'c2', name: 'Amex Gold', limit: 15000, currentBalance: 450, dueDate: 28, minDue: 50, apr: 20.99 },
  ] as any[],
};