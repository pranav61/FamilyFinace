export type TransactionType = 'income' | 'expense';

export type Category = 
  | 'Salary' 
  | 'Bonus' 
  | 'Freelance' 
  | 'Dividends' 
  | 'Groceries' 
  | 'Rent' 
  | 'Utilities' 
  | 'School' 
  | 'Insurance' 
  | 'Medical' 
  | 'Travel' 
  | 'Entertainment' 
  | 'Miscellaneous'
  | 'Investments'
  | 'Credit Card Payment';

export interface Member {
  id: string;
  name: string;
  role: 'Earner' | 'Dependent';
  avatar: string;
}

export interface Transaction {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  memberId: string; // Who earned/spent it
}

export interface Investment {
  id: string;
  symbol: string;
  name: string;
  type: 'Stock' | 'ETF' | 'Crypto';
  quantity: number;
  investedAmount: number; // Total cost basis
  currentPrice: number; // Manual entry for simplicity in this demo, or fetched
  lastUpdated: string;
}

export interface CreditCard {
  id: string;
  name: string;
  limit: number;
  currentBalance: number;
  dueDate: number; // Day of month (1-31)
  minDue: number;
  apr: number;
}

export type ViewState = 'dashboard' | 'transactions' | 'investments' | 'cards' | 'settings';

export interface AppData {
  transactions: Transaction[];
  investments: Investment[];
  creditCards: CreditCard[];
}