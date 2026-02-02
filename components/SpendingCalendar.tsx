import React, { useState, useMemo } from 'react';
import { Transaction, CategoryItem } from '../types';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon } from 'lucide-react';

interface SpendingCalendarProps {
  transactions: Transaction[];
  categories: CategoryItem[];
}

export const SpendingCalendar: React.FC<SpendingCalendarProps> = ({ transactions, categories }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const daysInMonth = useMemo(() => {
    return new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  }, [currentDate]);

  const firstDayOfMonth = useMemo(() => {
    return new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  }, [currentDate]);

  const monthStats = useMemo(() => {
    const stats: Record<number, { expense: number; income: number; count: number }> = {};
    
    transactions.forEach(t => {
      const d = new Date(t.date);
      if (d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear()) {
        const day = d.getDate();
        if (!stats[day]) stats[day] = { expense: 0, income: 0, count: 0 };
        
        if (t.type === 'expense') stats[day].expense += t.amount;
        else stats[day].income += t.amount;
        stats[day].count++;
      }
    });
    return stats;
  }, [transactions, currentDate]);

  const selectedDayTransactions = useMemo(() => {
    if (selectedDay === null) return [];
    return transactions.filter(t => {
        const d = new Date(t.date);
        return d.getDate() === selectedDay && 
               d.getMonth() === currentDate.getMonth() && 
               d.getFullYear() === currentDate.getFullYear();
    });
  }, [selectedDay, transactions, currentDate]);

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
    setSelectedDay(null);
  };

  const getIntensityColor = (amount: number) => {
    if (amount === 0) return '';
    if (amount < 500) return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300';
    if (amount < 2000) return 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300';
    return 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300';
  };

  const getCategoryIcon = (catName: string) => {
    const cat = categories.find(c => c.name === catName);
    return cat ? cat.icon : '📦';
  };

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Spending Calendar</h2>
            <div className="flex items-center bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-1">
                <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                    <ChevronLeft size={20} className="text-gray-600 dark:text-gray-300" />
                </button>
                <span className="px-4 font-bold text-gray-800 dark:text-white w-32 text-center">
                    {currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
                </span>
                <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                    <ChevronRight size={20} className="text-gray-600 dark:text-gray-300" />
                </button>
            </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
            <div className="grid grid-cols-7 gap-2 mb-2 text-center">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-xs font-semibold text-gray-400 uppercase tracking-wide py-2">
                        {day}
                    </div>
                ))}
            </div>
            
            <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square"></div>
                ))}
                
                {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const data = monthStats[day];
                    const hasData = data && (data.expense > 0 || data.income > 0);
                    const colorClass = data ? getIntensityColor(data.expense) : '';
                    
                    return (
                        <button
                            key={day}
                            onClick={() => setSelectedDay(day)}
                            className={`aspect-square rounded-xl border relative transition-all flex flex-col items-center justify-start pt-2
                                ${hasData ? colorClass : 'bg-gray-50 dark:bg-gray-700/20 text-gray-400 border-transparent'}
                                ${selectedDay === day ? 'ring-2 ring-blue-500 z-10 scale-105 shadow-lg' : ''}
                                hover:bg-gray-100 dark:hover:bg-gray-700
                            `}
                        >
                            <span className="text-xs font-medium">{day}</span>
                            {hasData && (
                                <div className="mt-1 flex flex-col items-center">
                                    {data.expense > 0 && <span className="text-[10px] font-bold">-₹{Math.round(data.expense)}</span>}
                                    {data.income > 0 && <span className="text-[10px] text-green-600 font-bold">+₹{Math.round(data.income)}</span>}
                                    <div className="flex gap-0.5 mt-1">
                                        {Array.from({ length: Math.min(data.count, 3) }).map((_, idx) => (
                                            <div key={idx} className="w-1 h-1 rounded-full bg-current opacity-50"></div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>

        {/* Selected Day Details */}
        {selectedDay !== null && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedDay(null)}>
                <div 
                    className="bg-white dark:bg-gray-800 w-full max-w-md rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[70vh] animate-slide-up"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700">
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <CalendarIcon size={20} className="text-blue-500" />
                                {new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDay).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                            </h3>
                        </div>
                        <button onClick={() => setSelectedDay(null)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-4 overflow-y-auto custom-scrollbar">
                        {selectedDayTransactions.length === 0 ? (
                            <p className="text-center text-gray-500 py-8">No transactions for this day.</p>
                        ) : (
                            <div className="space-y-3">
                                {selectedDayTransactions.map(t => (
                                    <div key={t.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-100 dark:border-gray-700">
                                        <div className="flex items-center gap-3">
                                            <div className="text-xl">{t.type === 'income' ? '💸' : getCategoryIcon(t.category)}</div>
                                            <div>
                                                <p className="font-semibold text-gray-800 dark:text-white text-sm">{t.description}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{t.category} • {t.paymentMethod}</p>
                                            </div>
                                        </div>
                                        <span className={`font-bold text-sm ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                            {t.type === 'income' ? '+' : '-'}₹{t.amount}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};
