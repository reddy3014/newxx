import React, { useMemo } from 'react';
import { Transaction, Budget, TimeRange, CategoryItem, UserProfile } from '../types';
import { ArrowRight, AlertTriangle, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { DateFilter } from './DateFilter';
import { AnimatedCounter } from './AnimatedCounter';
import { User } from 'firebase/auth';

interface DashboardProps {
  transactions: Transaction[]; 
  allTransactions: Transaction[]; 
  budgets: Budget[];
  onChangeView: (view: any) => void;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  customStart: string;
  setCustomStart: (date: string) => void;
  customEnd: string;
  setCustomEnd: (date: string) => void;
  categories: CategoryItem[];
  user: User | null;
  userProfile?: UserProfile;
  onOpenAIInsights: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  transactions, 
  allTransactions, 
  budgets, 
  onChangeView, 
  timeRange, 
  setTimeRange,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd,
  categories,
  user,
  userProfile,
  onOpenAIInsights
}) => {

  // Stats from filtered transactions
  const stats = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0);
    
    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0);

    // Breakdown calculations
    const calcByMethod = (type: 'income' | 'expense', method: string) => {
        return transactions
            .filter(t => t.type === type && t.paymentMethod === method)
            .reduce((acc, curr) => acc + curr.amount, 0);
    };

    const incomeCash = calcByMethod('income', 'Cash');
    const incomeUPI = calcByMethod('income', 'UPI');
    
    const expenseCash = calcByMethod('expense', 'Cash');
    const expenseUPI = calcByMethod('expense', 'UPI');

    return {
      income,
      expense,
      balance: income - expense,
      incomeCash,
      incomeUPI,
      expenseCash,
      expenseUPI,
      balanceCash: incomeCash - expenseCash,
      balanceUPI: incomeUPI - expenseUPI
    };
  }, [transactions]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  const budgetAlerts = useMemo(() => {
    return budgets.map(b => {
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category === b.category)
        .reduce((acc, curr) => acc + curr.amount, 0);
      return { ...b, spent, percentage: b.limit > 0 ? (spent / b.limit) * 100 : 0 };
    }).filter(b => b.percentage >= 80);
  }, [budgets, transactions]);

  const getCategoryIcon = (catName: string) => {
    const cat = categories.find(c => c.name === catName);
    return cat ? cat.icon : '📦';
  };

  const getCategoryColor = (catName: string) => {
    const cat = categories.find(c => c.name === catName);
    return cat ? cat.color : '#6B7280';
  };

  const getTimeRangeLabel = () => {
    switch (timeRange) {
        case 'this-month': return 'This Month';
        case 'last-month': return 'Last Month';
        case 'last-3-months': return 'Last 3 Months';
        case 'last-6-months': return 'Last 6 Months';
        case 'last-1-year': return 'Last 1 Year';
        case 'all-time': return 'All Time';
        case 'custom': return 'Custom Range';
        default: return 'Overview';
    }
  };

  // Helper for Indian Rupee formatting
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-IN', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2
    });
  };

  const formatSmallCurrency = (amount: number) => {
    return amount.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    });
  };

  // Use profile name if available, fallback to display name, then email
  const displayName = userProfile?.name || user?.displayName || user?.email?.split('@')[0] || 'Student';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
             Welcome, {displayName}
           </h2>
           <p className="text-gray-500 dark:text-gray-400">
             Here's your financial summary for {getTimeRangeLabel().toLowerCase()}.
           </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-center">
            <DateFilter 
                timeRange={timeRange}
                setTimeRange={setTimeRange}
                customStart={customStart}
                setCustomStart={setCustomStart}
                customEnd={customEnd}
                setCustomEnd={setCustomEnd}
            />
        </div>
      </div>

      {/* Stats Cards - Redesigned to be Slimmer */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        
        {/* Net Balance - Spans full width (2 columns) */}
        <div className="col-span-2 bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center transition-all duration-300 hover:shadow-md">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl mr-4 shrink-0 self-start">
              <Wallet size={28} strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-0.5">Net Balance</p>
              <h3 className={`text-3xl font-bold ${stats.balance < 0 ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>
                ₹ <AnimatedCounter value={Math.abs(stats.balance)} formatter={formatCurrency} />
              </h3>
              <div className="flex gap-3 mt-1.5">
                  <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                    Cash: <span className={stats.balanceCash < 0 ? 'text-red-400' : ''}>{stats.balanceCash < 0 ? '-' : ''}₹{formatSmallCurrency(Math.abs(stats.balanceCash))}</span>
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                    UPI: <span className={stats.balanceUPI < 0 ? 'text-red-400' : ''}>{stats.balanceUPI < 0 ? '-' : ''}₹{formatSmallCurrency(Math.abs(stats.balanceUPI))}</span>
                  </span>
              </div>
            </div>
        </div>

        {/* Income Card */}
        <div className="col-span-1 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-center transition-all duration-300 hover:shadow-md">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg">
                <ArrowDownLeft size={16} strokeWidth={2.5} />
              </div>
              <span className="text-xs font-bold text-gray-400 dark:text-gray-500 tracking-wider uppercase">Income</span>
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
              ₹<AnimatedCounter value={stats.income} formatter={formatCurrency} />
            </h3>
            <div className="flex flex-col sm:flex-row sm:gap-3 gap-0.5 mt-1.5">
                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                    Cash: ₹{formatSmallCurrency(stats.incomeCash)}
                </span>
                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                    UPI: ₹{formatSmallCurrency(stats.incomeUPI)}
                </span>
            </div>
        </div>

        {/* Expenses Card */}
        <div className="col-span-1 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-center transition-all duration-300 hover:shadow-md">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg">
                <ArrowUpRight size={16} strokeWidth={2.5} />
              </div>
              <span className="text-xs font-bold text-gray-400 dark:text-gray-500 tracking-wider uppercase">Expenses</span>
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
              ₹<AnimatedCounter value={stats.expense} formatter={formatCurrency} />
            </h3>
            <div className="flex flex-col sm:flex-row sm:gap-3 gap-0.5 mt-1.5">
                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                    Cash: ₹{formatSmallCurrency(stats.expenseCash)}
                </span>
                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                    UPI: ₹{formatSmallCurrency(stats.expenseUPI)}
                </span>
            </div>
        </div>

      </div>

      {/* Budget Alerts */}
      {budgetAlerts.length > 0 && (
        <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-xl p-4 animate-enter">
          <h4 className="flex items-center text-orange-800 dark:text-orange-400 font-semibold mb-3">
            <AlertTriangle size={18} className="mr-2" />
            Budget Alerts ({getTimeRangeLabel()})
          </h4>
          <div className="space-y-3">
            {budgetAlerts.map(b => (
              <div key={b.category} className="flex flex-col sm:flex-row sm:items-center justify-between text-sm bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm">
                <span className="font-medium text-gray-700 dark:text-gray-200 mb-2 sm:mb-0">
                  {b.category} budget at {Math.round(b.percentage)}%
                </span>
                <div className="flex items-center space-x-3 w-full sm:w-auto">
                   <div className="w-full sm:w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${b.percentage >= 100 ? 'bg-red-500' : 'bg-orange-500'}`}
                        style={{ width: `${Math.min(b.percentage, 100)}%` }}
                      ></div>
                   </div>
                   <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
                     ₹{b.spent.toFixed(0)} / ₹{b.limit}
                   </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <h3 className="font-bold text-lg text-gray-800 dark:text-white">Recent Activity</h3>
          <button 
            onClick={() => onChangeView('transactions')}
            className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline flex items-center"
          >
            View All <ArrowRight size={16} className="ml-1" />
          </button>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {recentTransactions.length === 0 ? (
             <div className="p-8 text-center text-gray-500 dark:text-gray-400">
               No transactions found for this period.
             </div>
          ) : (
            recentTransactions.map((t, index) => (
              <div 
                key={t.id} 
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors flex items-center justify-between animate-enter"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-sm shrink-0"
                    style={{ backgroundColor: `${t.type === 'income' ? '#22C55E' : getCategoryColor(t.category)}20` }}
                  >
                    {t.type === 'income' ? '💸' : getCategoryIcon(t.category)}
                  </div>
                  <div className="overflow-hidden min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate text-sm sm:text-base">{t.description}</p>
                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-0.5 space-x-2">
                      <span className="whitespace-nowrap">{new Date(t.date).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-gray-600 dark:text-gray-300 whitespace-nowrap text-[10px] sm:text-xs">
                        {t.category}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="pl-2 shrink-0">
                  <span className={`font-bold text-base ${t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {t.type === 'income' ? '+' : '-'}₹{t.amount.toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};