
export type TransactionType = 'expense' | 'income';

export type Category = string; // Simplified to string to allow custom categories

export interface CategoryItem {
  name: string;
  icon: string;
  color: string;
  isDefault?: boolean;
}

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string; // ISO String
  description: string;
  type: TransactionType;
  paymentMethod: 'Cash' | 'Card' | 'Transfer' | 'Other' | 'UPI';
}

export interface Budget {
  category: string;
  limit: number; // Acts as the default limit
  history?: Record<string, number>; // Specific limits for specific months "YYYY-MM"
}

export interface UserProfile {
  name: string;
  age: string;
  institution: string;
  address: string;
  isComplete: boolean;
}

export type DebtType = 'borrowed' | 'lent';

export interface DebtTransaction {
  id: string;
  date: string;
  amount: number;
  type: 'increase' | 'decrease'; // increase = borrowed more/lent more, decrease = paid back/received
  note?: string;
}

export interface DebtRecord {
  id: string;
  type: DebtType; // 'borrowed' means I owe money, 'lent' means they owe me
  personName: string;
  amount: number;
  dueDate?: string;
  note?: string; // Initial note
  isSettled: boolean;
  date: string; // Date created
  transactions?: DebtTransaction[];
}

export interface NoteRecord {
  id: string;
  title: string;
  content: string;
  date: string;
}

export interface SavingsLog {
  id: string;
  date: string;
  amount: number;
  type: 'deposit' | 'withdraw';
  description: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount?: number;
  savedAmount: number;
  color: string;
  icon: string;
  logs?: SavingsLog[];
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingDay: number; // 1-31
  category: string;
  cycle: 'monthly' | 'yearly';
  active: boolean;
}

export interface AppData {
  transactions: Transaction[];
  budgets: Budget[];
  categories: CategoryItem[];
  debts: DebtRecord[];
  notes: NoteRecord[];
  savings: SavingsGoal[];
  subscriptions: Subscription[];
  darkMode: boolean;
  profile?: UserProfile;
}

export type ViewState = 'dashboard' | 'transactions' | 'analytics' | 'budget' | 'debts' | 'calendar';

export type TimeRange = 'this-month' | 'last-month' | 'last-3-months' | 'last-6-months' | 'last-1-year' | 'all-time' | 'custom';
