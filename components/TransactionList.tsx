import React, { useMemo, useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Transaction, Budget, TimeRange, CategoryItem } from '../types';
import { Search, Filter, Download, IndianRupee, Wallet, FileText, ChevronDown, Trash2, SlidersHorizontal, X, ArrowUp, ArrowDown } from 'lucide-react';
import { exportTransactionsToPDF, getDateRangeLabel } from '../services/storage';
import { DateFilter } from './DateFilter';

interface TransactionListProps {
  transactions: Transaction[];
  budgets: Budget[];
  onTransactionClick: (transaction: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  customStart: string;
  setCustomStart: (date: string) => void;
  customEnd: string;
  setCustomEnd: (date: string) => void;
  categories: CategoryItem[];
}

export const TransactionList: React.FC<TransactionListProps> = ({ 
  transactions, 
  budgets, 
  onTransactionClick,
  onDeleteTransaction,
  timeRange,
  setTimeRange,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd,
  categories
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategories, setFilterCategories] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');
  
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              t.category.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || t.type === filterType;
        const matchesCategory = filterCategories.length === 0 || filterCategories.includes(t.category);
        return matchesSearch && matchesType && matchesCategory;
      })
      .sort((a, b) => {
        if (sortOrder === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
        if (sortOrder === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
        if (sortOrder === 'amount-desc') return b.amount - a.amount;
        if (sortOrder === 'amount-asc') return a.amount - b.amount;
        return 0;
      });
  }, [transactions, searchTerm, filterType, filterCategories, sortOrder]);

  const getCategoryIcon = (catName: string) => {
    const cat = categories.find(c => c.name === catName);
    return cat ? cat.icon : '📦';
  };

  const getCategoryColor = (catName: string) => {
    const cat = categories.find(c => c.name === catName);
    return cat ? cat.color : '#6B7280';
  };

  const handleDeleteClick = (e: React.MouseEvent, t: Transaction) => {
    e.stopPropagation(); // Prevent opening the transaction details
    if (window.confirm('Are you sure you want to delete this transaction?')) {
        // Trigger exit animation
        setDeletingId(t.id);
        
        // Wait for animation to finish (300ms matches css animation duration) before actually deleting
        setTimeout(() => {
            onDeleteTransaction(t.id);
            setDeletingId(null);
        }, 300);
    }
  };

  const handleExport = (type: 'expenses' | 'income' | 'all') => {
    setShowExportMenu(false);
    const dateLabel = getDateRangeLabel(timeRange, customStart, customEnd);

    switch(type) {
        case 'expenses':
            exportTransactionsToPDF(
                transactions.filter(t => t.type === 'expense'), 
                "Expense Report", 
                "expenses",
                dateLabel
            );
            break;
        case 'income':
             exportTransactionsToPDF(
                transactions.filter(t => t.type === 'income'), 
                "Income Report", 
                "income",
                dateLabel
            );
            break;
        case 'all':
            exportTransactionsToPDF(transactions, "Complete Financial Report", "all_data", dateLabel);
            break;
    }
  };

  const handleCategoryToggle = (category: string) => {
    setFilterCategories(prev => {
        if (prev.includes(category)) {
            return prev.filter(c => c !== category);
        } else {
            return [...prev, category];
        }
    });
  };

  const activeFiltersCount = (filterType !== 'all' ? 1 : 0) + (filterCategories.length > 0 ? 1 : 0) + (sortOrder !== 'date-desc' ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Transactions</h2>
          <p className="text-gray-500 dark:text-gray-400">Manage and view your history.</p>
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

            <div className="relative" ref={menuRef}>
                <button 
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm w-full md:w-auto"
                >
                <Download size={16} />
                <span>Export PDF</span>
                <ChevronDown size={14} className={`transform transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />
                </button>

                {/* Export Menu Dropdown */}
                {showExportMenu && (
                    <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-50 overflow-hidden animate-fade-in">
                        <div className="p-2 space-y-1">
                            <button 
                                onClick={() => handleExport('expenses')}
                                className="w-full flex items-center p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group text-left"
                            >
                                <div className="p-2 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-lg mr-3 group-hover:bg-red-100 dark:group-hover:bg-red-900/30">
                                    <IndianRupee size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Export Expenses</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">All your expense records</p>
                                </div>
                                <Download size={16} className="text-gray-400" />
                            </button>

                            <button 
                                onClick={() => handleExport('income')}
                                className="w-full flex items-center p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group text-left"
                            >
                                <div className="p-2 bg-green-50 dark:bg-green-900/20 text-green-500 rounded-lg mr-3 group-hover:bg-green-100 dark:group-hover:bg-green-900/30">
                                    <Wallet size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Export Income</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">All your income records</p>
                                </div>
                                <Download size={16} className="text-gray-400" />
                            </button>

                            <button 
                                onClick={() => handleExport('all')}
                                className="w-full flex items-center p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group text-left"
                            >
                                <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-500 rounded-lg mr-3 group-hover:bg-purple-100 dark:group-hover:bg-purple-900/30">
                                    <FileText size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Export All Data</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Complete financial summary</p>
                                </div>
                                <Download size={16} className="text-gray-400" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4 md:space-y-0 md:flex md:space-x-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
          />
        </div>
        
        <div className="relative">
            <button 
                onClick={() => setShowFilterMenu(true)}
                className={`flex items-center space-x-2 px-4 py-2 border rounded-lg text-sm font-medium transition-colors shadow-sm w-full md:w-auto justify-center
                    ${activeFiltersCount > 0 
                        ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300' 
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
            >
                <SlidersHorizontal size={16} />
                <span>Filter & Sort</span>
                {activeFiltersCount > 0 && (
                    <span className="flex items-center justify-center bg-blue-600 text-white text-[10px] w-5 h-5 rounded-full ml-1">
                        {activeFiltersCount}
                    </span>
                )}
            </button>
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-3">
        {filteredTransactions.length === 0 ? (
           <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
             <div className="inline-block p-4 rounded-full bg-gray-50 dark:bg-gray-900 mb-3">
               <Filter size={24} className="text-gray-400" />
             </div>
             <p className="text-gray-500 dark:text-gray-400">No transactions found matching your filters.</p>
           </div>
        ) : (
          filteredTransactions.map(t => (
            <div 
                key={t.id} 
                onClick={() => onTransactionClick(t)}
                className={`bg-white dark:bg-gray-800 py-3 px-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-all hover:shadow-md active:scale-[0.99] group 
                ${deletingId === t.id ? 'animate-exit' : 'animate-enter'}`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <div 
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-xl shrink-0"
                    style={{ backgroundColor: `${t.type === 'income' ? '#22C55E' : getCategoryColor(t.category)}20` }}
                >
                  {t.type === 'income' ? '💸' : getCategoryIcon(t.category)}
                </div>
                <div className="overflow-hidden min-w-0">
                  <h4 className="font-semibold text-gray-900 dark:text-white truncate text-sm sm:text-base">{t.description}</h4>
                  <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-0.5 space-x-2">
                    <span className="whitespace-nowrap">{new Date(t.date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-gray-600 dark:text-gray-300 whitespace-nowrap text-[10px] sm:text-xs">
                      {t.category}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 pl-2 shrink-0">
                <span className={`text-base sm:text-lg font-bold ${t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {t.type === 'income' ? '+' : '-'}₹{t.amount.toFixed(2)}
                </span>
                
                {/* Delete Button: Always visible, prevents row click propagation */}
                <button
                    type="button"
                    onClick={(e) => handleDeleteClick(e, t)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors z-10"
                    title="Delete Transaction"
                >
                    <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Filter Modal Popup - Rendered via Portal to sit on top of everything */}
      {showFilterMenu && createPortal(
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh] animate-slide-up sm:animate-scale-in">
                
                {/* Drag handle for mobile visual cue */}
                <div className="sm:hidden w-full flex justify-center pt-3 pb-1 shrink-0">
                  <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                </div>

                {/* Header */}
                <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700 shrink-0">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">Filter & Sort</h3>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => {
                                setFilterType('all');
                                setFilterCategories([]);
                                setSortOrder('date-desc');
                            }}
                            className="text-sm text-blue-600 dark:text-blue-400 font-medium hover:underline px-2"
                        >
                            Reset
                        </button>
                        <button onClick={() => setShowFilterMenu(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
                    {/* Sort */}
                    <section>
                         <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Sort By</h4>
                         <div className="grid grid-cols-2 gap-3">
                             {[
                                { label: 'Newest First', value: 'date-desc', icon: <ArrowDown size={14} /> },
                                { label: 'Oldest First', value: 'date-asc', icon: <ArrowUp size={14} /> },
                                { label: 'Highest Amount', value: 'amount-desc', icon: <ArrowUp size={14} /> },
                                { label: 'Lowest Amount', value: 'amount-asc', icon: <ArrowDown size={14} /> }
                            ].map((opt) => (
                                <button
                                    key={opt.value}
                                    onClick={() => setSortOrder(opt.value as any)}
                                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium border transition-all ${
                                        sortOrder === opt.value
                                        ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300'
                                        : 'bg-white border-gray-100 text-gray-600 dark:bg-gray-700/50 dark:border-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                                    }`}
                                >
                                    <span className="flex items-center gap-2">
                                        {opt.icon}
                                        {opt.label}
                                    </span>
                                    {sortOrder === opt.value && <div className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400"></div>}
                                </button>
                            ))}
                         </div>
                    </section>

                    {/* Type */}
                    <section>
                         <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Transaction Type</h4>
                         <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-xl">
                            {['all', 'income', 'expense'].map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setFilterType(t as any)}
                                    className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all capitalize ${
                                        filterType === t
                                        ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                    }`}
                                >
                                    {t === 'all' ? 'All' : t}
                                </button>
                            ))}
                         </div>
                    </section>

                    {/* Categories */}
                    <section>
                         <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Category</h4>
                         <div className="flex flex-wrap gap-2">
                             <button
                                onClick={() => setFilterCategories([])}
                                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                                    filterCategories.length === 0
                                    ? 'bg-gray-800 text-white dark:bg-white dark:text-gray-900 border-transparent'
                                    : 'bg-white border-gray-200 text-gray-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300'
                                }`}
                            >
                                All Categories
                            </button>
                            {categories.map(cat => (
                                <button
                                    key={cat.name}
                                    onClick={() => handleCategoryToggle(cat.name)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                                        filterCategories.includes(cat.name)
                                        ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300'
                                        : 'bg-white border-gray-200 text-gray-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750'
                                    }`}
                                >
                                    <span>{cat.icon}</span>
                                    <span>{cat.name}</span>
                                </button>
                            ))}
                         </div>
                    </section>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                    <button 
                        onClick={() => setShowFilterMenu(false)}
                        className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-600/20 active:scale-[0.98] transition-all"
                    >
                        Apply Filters ({activeFiltersCount})
                    </button>
                </div>
            </div>
        </div>,
        document.body
      )}
    </div>
  );
};