
import { Budget, Transaction, CategoryItem } from './types';

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { name: 'Food', icon: '🍕', color: '#EF4444', isDefault: true },
  { name: 'Transport', icon: '🚌', color: '#F59E0B', isDefault: true },
  { name: 'Books', icon: '📚', color: '#3B82F6', isDefault: true },
  { name: 'Entertainment', icon: '🎮', color: '#8B5CF6', isDefault: true },
  { name: 'Utilities', icon: '💡', color: '#10B981', isDefault: true },
  { name: 'Shopping', icon: '🛍️', color: '#EC4899', isDefault: true },
  { name: 'Health', icon: '🏥', color: '#06B6D4', isDefault: true },
  { name: 'Other', icon: '📦', color: '#6B7280', isDefault: true },
];

// Keep for backward compatibility imports if needed, but components should use props
export const CATEGORIES = DEFAULT_CATEGORIES;

export const INCOME_CATEGORY_COLOR = '#22C55E';

export const DEFAULT_BUDGETS: Budget[] = [
  { category: 'Food', limit: 300 },
  { category: 'Transport', limit: 100 },
  { category: 'Entertainment', limit: 150 },
  { category: 'Shopping', limit: 100 },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const CHART_COLORS = [
  '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#6B7280'
];
