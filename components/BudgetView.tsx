import React, { useState, useMemo } from 'react';
import { Budget, Transaction, TimeRange, CategoryItem } from '../types';
import { Edit3, Check, X, AlertCircle, Download, Info, Calendar } from 'lucide-react';
import { exportBudgetsToPDF } from '../services/storage';
import { DateFilter } from './DateFilter';

interface BudgetViewProps {
  budgets: Budget[];
  transactions: Transaction[];
  onUpdateBudget: (category: string, limit: number, type: 'default' | 'specific', month?: string) => void;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  customStart: string;
  setCustomStart: (date: string) => void;
  customEnd: string;
  setCustomEnd: (date: string) => void;
  categories: CategoryItem[];
}

export const BudgetView: React.FC<BudgetViewProps> = ({ 
  budgets, 
  transactions, 
  onUpdateBudget,
  timeRange,
  setTimeRange,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd,
  categories
}) => {
  const [editingBudget, setEditingBudget] = useState<{ category: string, currentLimit: number } | null>(null);
  
  // Modal state
  const [editAmount, setEditAmount] = useState<string>('');
  const [editMode, setEditMode] = useState<'default' | 'specific'>('specific');
  const [editMonth, setEditMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM

  // Generate list of months in the selected range
  const monthKeys = useMemo(() => {
    const now = new Date();
    let start: Date;
    let end: Date = new Date();
    end.setHours(23, 59, 59, 999);

    switch (timeRange) {
        case 'this-month':
            start = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        case 'last-month':
            start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            end = new Date(now.getFullYear(), now.getMonth(), 0);
            break;
        case 'last-3-months':
            start = new Date(now.getFullYear(), now.getMonth() - 3, 1);
            break;
        case 'last-6-months':
            start = new Date(now.getFullYear(), now.getMonth() - 6, 1);
            break;
        case 'last-1-year':
            start = new Date(now.getFullYear() - 1, now.getMonth(), 1);
            break;
        case 'all-time':
            if (transactions.length === 0) return [`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`];
            const dates = transactions.map(t => new Date(t.date).getTime());
            start = new Date(Math.min(...dates));
            start.setDate(1);
            end = new Date(Math.max(...dates));
            break;
        case 'custom':
            if (!customStart || !customEnd) return [];
            start = new Date(customStart);
            end = new Date(customEnd);
            break;
        default:
            start = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const keys: string[] = [];
    const current = new Date(start);
    // Ensure we capture all months in range
    while (current <= end || (current.getMonth() === end.getMonth() && current.getFullYear() === end.getFullYear())) {
        const key = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`;
        if (!keys.includes(key)) keys.push(key);
        current.setMonth(current.getMonth() + 1);
        if (current.getFullYear() > end.getFullYear() + 5) break; // safety
    }
    return keys;
  }, [timeRange, customStart, customEnd, transactions]);

  // Determine period label
  const label = useMemo(() => {
     switch (timeRange) {
        case 'this-month': return 'This Month';
        case 'last-month': return 'Last Month';
        case 'last-3-months': return 'Last 3 Months';
        case 'last-6-months': return 'Last 6 Months';
        case 'last-1-year': return 'Last 1 Year';
        case 'all-time': return 'All Time';
        case 'custom': return 'Custom Range';
        default: return 'Current Period';
     }
  }, [timeRange]);

  // Determine primary month for editing context
  const primaryMonthKey = useMemo(() => {
    if (timeRange === 'this-month') return new Date().toISOString().slice(0, 7);
    if (timeRange === 'last-month') {
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        return d.toISOString().slice(0, 7);
    }
    // Default to current month for ranges
    return new Date().toISOString().slice(0, 7);
  }, [timeRange]);

  // Initialize edit modal
  const handleStartEdit = (category: string) => {
    // Determine the "limit" to show initially. 
    // If specific month view, show that month's budget.
    // Else show default.
    const b = budgets.find(b => b.category === category);
    const initialMonth = primaryMonthKey;
    
    // Check if there is a specific limit for this primary month
    const specificLimit = b?.history?.[initialMonth];
    const defaultLimit = b?.limit || 0;
    
    setEditingBudget({ category, currentLimit: defaultLimit }); // Store base ref
    setEditMonth(initialMonth);
    
    if (timeRange === 'last-month' || timeRange === 'this-month') {
        setEditMode('specific');
        setEditAmount((specificLimit ?? defaultLimit).toString());
    } else {
        setEditMode('default');
        setEditAmount(defaultLimit.toString());
    }
  };

  const handleSaveEdit = () => {
    if (!editingBudget) return;
    const amount = parseFloat(editAmount);
    
    if (!isNaN(amount) && amount >= 0) {
      onUpdateBudget(editingBudget.category, amount, editMode, editMode === 'specific' ? editMonth : undefined);
    }
    setEditingBudget(null);
  };

  // Calculate Overall Stats based on filtered months
  const { totalBudget, totalSpent, totalPercentage, totalRemaining } = useMemo(() => {
    // Sum budget for each month in range for each category
    let summedBudget = 0;

    budgets.forEach(b => {
        monthKeys.forEach(key => {
            summedBudget += b.history?.[key] ?? b.limit;
        });
        // Edge case: no keys (empty custom range?), allow at least default
        if (monthKeys.length === 0) summedBudget += b.limit;
    });

    const expenseSum = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    
    return {
      totalBudget: summedBudget,
      totalSpent: expenseSum,
      totalPercentage: summedBudget > 0 ? (expenseSum / summedBudget) * 100 : 0,
      totalRemaining: summedBudget - expenseSum
    };
  }, [budgets, transactions, monthKeys]);

  const getSpentAmount = (category: string) => {
    return transactions
      .filter(t => t.type === 'expense' && t.category === category)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const getEffectiveBudget = (category: string) => {
    const b = budgets.find(b => b.category === category);
    if (!b) return 0;
    
    let total = 0;
    if (monthKeys.length === 0) return b.limit;
    
    monthKeys.forEach(key => {
        total += b.history?.[key] ?? b.limit;
    });
    return total;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Budgets</h2>
          <div className="flex items-center gap-2">
            <p className="text-gray-500 dark:text-gray-400">Track spending limits.</p>
            <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs px-2 py-0.5 rounded-full font-medium">
              {label}
            </span>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row md:items-center gap-3">
             <DateFilter 
                timeRange={timeRange}
                setTimeRange={setTimeRange}
                customStart={customStart}
                setCustomStart={setCustomStart}
                customEnd={customEnd}
                setCustomEnd={setCustomEnd}
            />

            <button 
            onClick={() => exportBudgetsToPDF(budgets, transactions, label, timeRange as TimeRange, customStart, customEnd)}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm text-gray-700 dark:text-gray-200 w-full md:w-auto"
            >
            <Download size={16} />
            <span>Export PDF</span>
            </button>
        </div>
      </div>

      {/* Info Banner */}
      {monthKeys.length > 1 && (
        <div className="flex items-start bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 text-sm text-blue-800 dark:text-blue-200">
           <Info size={18} className="mr-2 mt-0.5 shrink-0" />
           <p>
             You are viewing the budget for <strong>{monthKeys.length} months</strong>. The limits shown below are the sum of the monthly budgets for this period.
           </p>
        </div>
      )}

      {/* Overall Budget Card */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Overall Budget ({label})</h3>
        
        <div className="flex justify-between items-end mb-2">
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Total Limit</p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">₹{totalBudget.toFixed(0)}</p>
          </div>
          <div className="text-right">
             <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Total Spent</p>
             <p className="text-3xl font-bold text-red-600 dark:text-red-400">₹{totalSpent.toFixed(0)}</p>
          </div>
        </div>

        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3 overflow-hidden mb-2">
           <div 
             className={`h-3 rounded-full transition-all duration-500 ${
               totalPercentage > 100 ? 'bg-red-500' :
               totalPercentage > 80 ? 'bg-orange-500' :
               'bg-blue-500'
             }`}
             style={{ width: `${Math.min(totalPercentage, 100)}%` }}
           ></div>
        </div>
        <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
          <span>{totalPercentage.toFixed(1)}% used</span>
          <span className={totalRemaining < 0 ? 'text-red-500 font-semibold' : ''}>
            {totalRemaining < 0 ? `Over by ₹${Math.abs(totalRemaining).toFixed(0)}` : `₹${totalRemaining.toFixed(0)} remaining`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Use dynamic categories instead of constant */}
        {categories.filter(c => c.name !== 'Income').map(cat => {
          const effectiveLimit = getEffectiveBudget(cat.name);
          const spent = getSpentAmount(cat.name);
          const percentage = effectiveLimit > 0 ? (spent / effectiveLimit) * 100 : 0;
          const remaining = effectiveLimit - spent;
          const isOverBudget = spent > effectiveLimit && effectiveLimit > 0;
          const isNearLimit = percentage >= 80 && !isOverBudget;

          return (
            <div key={cat.name} className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all hover:shadow-md">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                    style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                  >
                    {cat.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white">{cat.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        {monthKeys.length > 1 ? `Total Limit (${monthKeys.length} mo)` : 'Monthly Limit'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                    <span className="font-bold text-gray-900 dark:text-white">₹{effectiveLimit.toFixed(0)}</span>
                    <button 
                      onClick={() => handleStartEdit(cat.name)}
                      className="text-gray-400 hover:text-blue-500 transition-colors p-1"
                      title="Edit Budget"
                    >
                      <Edit3 size={14} />
                    </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <div className="flex flex-wrap gap-x-2">
                    <span className={`${isOverBudget ? 'text-red-500' : 'text-gray-600 dark:text-gray-300'}`}>
                        ₹{spent.toFixed(0)} spent
                    </span>
                    <span className="text-gray-300 dark:text-gray-600">|</span>
                    <span className={`${remaining < 0 ? 'text-red-500' : 'text-green-600 dark:text-green-400'} font-medium`}>
                        {remaining < 0 ? `Over by ₹${Math.abs(remaining).toFixed(0)}` : `₹${remaining.toFixed(0)} left`}
                    </span>
                  </div>
                  <span className="text-gray-400">
                    {percentage.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className={`h-2.5 rounded-full transition-all duration-500 ${
                        isOverBudget ? 'bg-red-500' :
                        isNearLimit ? 'bg-orange-500' :
                        'bg-blue-500'
                    }`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
                {(isOverBudget || isNearLimit) && (
                  <div className={`flex items-center text-xs mt-2 ${isOverBudget ? 'text-red-500' : 'text-orange-500'}`}>
                    <AlertCircle size={14} className="mr-1" />
                    {isOverBudget ? 'Over budget!' : 'Approaching limit'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Budget Modal */}
      {editingBudget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
              <div className="bg-white dark:bg-gray-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden p-6 animate-scale-in">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                          Edit {editingBudget.category} Budget
                      </h3>
                      <button onClick={() => setEditingBudget(null)} className="text-gray-400 hover:text-gray-600">
                          <X size={20} />
                      </button>
                  </div>
                  
                  <div className="space-y-4">
                      {/* Amount Input */}
                      <div>
                          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">New Limit</label>
                          <input
                            type="number"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-lg font-semibold dark:text-white"
                            autoFocus
                          />
                      </div>

                      {/* Mode Toggle */}
                      <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg space-y-3">
                          <label className="flex items-start space-x-2 cursor-pointer">
                              <input 
                                type="radio" 
                                checked={editMode === 'specific'} 
                                onChange={() => setEditMode('specific')}
                                className="mt-1"
                              />
                              <div>
                                  <span className="block text-sm font-medium text-gray-800 dark:text-white">Specific Month</span>
                                  <span className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Apply only to one month</span>
                                  {editMode === 'specific' && (
                                      <input 
                                        type="month"
                                        value={editMonth}
                                        onChange={(e) => setEditMonth(e.target.value)}
                                        className="mt-1 block w-full text-xs p-1 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                      />
                                  )}
                              </div>
                          </label>

                          <div className="border-t border-gray-200 dark:border-gray-600"></div>

                          <label className="flex items-start space-x-2 cursor-pointer pt-1">
                              <input 
                                type="radio" 
                                checked={editMode === 'default'} 
                                onChange={() => setEditMode('default')}
                                className="mt-1"
                              />
                              <div>
                                  <span className="block text-sm font-medium text-gray-800 dark:text-white">Default Limit</span>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">Apply to all months without specific overrides</span>
                              </div>
                          </label>
                      </div>

                      <button
                        onClick={handleSaveEdit}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition-colors"
                      >
                        Save Changes
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};