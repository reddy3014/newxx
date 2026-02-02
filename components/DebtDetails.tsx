
import React, { useState } from 'react';
import { DebtRecord, DebtTransaction } from '../types';
import { X, Calendar, User, FileText, Trash2, Edit2, CheckCircle2, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, IndianRupee, History } from 'lucide-react';

interface DebtDetailsProps {
  debt: DebtRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (d: DebtRecord) => void;
  onDelete: (id: string) => void;
  onToggleSettled: (id: string) => void;
  onUpdateDebt: (d: DebtRecord) => void;
}

export const DebtDetails: React.FC<DebtDetailsProps> = ({
  debt,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleSettled,
  onUpdateDebt
}) => {
  const [isTransactionMode, setIsTransactionMode] = useState(false);
  const [txnAmount, setTxnAmount] = useState('');

  if (!isOpen || !debt) return null;

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      onDelete(debt.id);
      onClose();
    }
  };

  const handleToggle = () => {
    onToggleSettled(debt.id);
  };

  const handleTransaction = (action: 'increase' | 'decrease') => {
    const amount = parseFloat(txnAmount);
    if (!amount || amount <= 0) return;

    const newAmount = action === 'increase' 
        ? debt.amount + amount 
        : Math.max(0, debt.amount - amount);

    const newTransaction: DebtTransaction = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        date: new Date().toISOString(),
        amount: amount,
        type: action,
        note: action === 'increase' 
            ? (debt.type === 'borrowed' ? 'Borrowed more' : 'Lent more')
            : (debt.type === 'borrowed' ? 'Paid back' : 'Received payment')
    };

    onUpdateDebt({ 
        ...debt, 
        amount: newAmount,
        transactions: [newTransaction, ...(debt.transactions || [])]
    });
    
    setTxnAmount('');
    setIsTransactionMode(false);
  };

  const isBorrowed = debt.type === 'borrowed';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white dark:bg-gray-800 w-full max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl relative transform transition-transform animate-slide-up sm:animate-none flex flex-col max-h-[90vh] overflow-y-auto custom-scrollbar"
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle for mobile visual cue */}
        <div className="sm:hidden w-full flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
        </div>

        <div className="p-6 pb-16 sm:pb-6">
            <div className="flex justify-between items-start mb-6">
                <button onClick={() => {
                    setIsTransactionMode(false);
                    onClose();
                }} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                    <X size={20} />
                </button>
                <div className="flex gap-2">
                    {!isTransactionMode && (
                        <>
                            <button 
                                onClick={() => setIsTransactionMode(true)}
                                className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors font-medium text-sm"
                            >
                                <ArrowLeftRight size={16} />
                                <span className="hidden sm:inline">Update</span>
                            </button>
                            <button 
                                onClick={() => {
                                    onEdit(debt);
                                    onClose();
                                }}
                                className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors font-medium text-sm"
                            >
                                <Edit2 size={16} />
                            </button>
                            <button 
                                onClick={handleDelete}
                                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors"
                            >
                                <Trash2 size={20} />
                            </button>
                        </>
                    )}
                </div>
            </div>

            {isTransactionMode ? (
                <div className="animate-fade-in space-y-6">
                    <div className="text-center">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Update Balance</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">Update the amount for this record.</p>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <IndianRupee size={20} className="text-gray-400" />
                        </div>
                        <input 
                            type="number" 
                            autoFocus
                            value={txnAmount}
                            onChange={(e) => setTxnAmount(e.target.value)}
                            className="w-full pl-10 pr-4 py-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white text-2xl font-bold text-center"
                            placeholder="0"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => handleTransaction('increase')}
                            className={`py-4 rounded-xl font-bold flex flex-col items-center justify-center gap-1 transition-all active:scale-[0.98] ${isBorrowed ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400'}`}
                        >
                            <ArrowUpRight size={24} />
                            <span>{isBorrowed ? 'Borrowed More' : 'Lent More'}</span>
                        </button>
                        <button
                            onClick={() => handleTransaction('decrease')}
                            className="py-4 rounded-xl font-bold flex flex-col items-center justify-center gap-1 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 transition-all active:scale-[0.98]"
                        >
                            <ArrowDownLeft size={24} />
                            <span>{isBorrowed ? 'Paid Back' : 'Received'}</span>
                        </button>
                    </div>

                    <button 
                        onClick={() => setIsTransactionMode(false)}
                        className="w-full py-3 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-medium"
                    >
                        Cancel
                    </button>
                </div>
            ) : (
                <div className="animate-fade-in">
                    <div className="text-center mb-8">
                        <div 
                            className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 shadow-sm font-bold text-white
                            ${isBorrowed ? 'bg-red-500' : 'bg-green-500'}`}
                        >
                            {debt.personName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex items-center justify-center gap-2 mb-1">
                        {isBorrowed ? <ArrowDownLeft size={20} className="text-red-500"/> : <ArrowUpRight size={20} className="text-green-500"/>}
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                            {isBorrowed ? 'You Borrowed' : 'You Lent'}
                        </span>
                        </div>
                        <h2 className={`text-3xl font-bold mb-1 ${isBorrowed ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                            ₹{debt.amount.toFixed(0)}
                        </h2>
                        <p className="text-gray-900 dark:text-white font-bold text-xl">{debt.personName}</p>
                    </div>

                    <div className="space-y-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 mb-4">
                        <div className="flex items-center justify-between p-2">
                            <div className="flex items-center text-gray-500 dark:text-gray-400">
                                <Calendar size={18} className="mr-3" />
                                <span className="text-sm">Created On</span>
                            </div>
                            <span className="font-medium text-gray-900 dark:text-white">
                                {new Date(debt.date).toLocaleDateString()}
                            </span>
                        </div>
                        
                        {debt.dueDate && (
                            <div className="flex items-center justify-between p-2 border-t border-gray-200 dark:border-gray-700">
                                <div className="flex items-center text-gray-500 dark:text-gray-400">
                                    <Calendar size={18} className="mr-3 text-orange-500" />
                                    <span className="text-sm text-orange-600 dark:text-orange-400 font-medium">Due Date</span>
                                </div>
                                <span className="font-medium text-gray-900 dark:text-white">
                                    {new Date(debt.dueDate).toLocaleDateString()}
                                </span>
                            </div>
                        )}

                        {debt.note && (
                            <div className="p-2 border-t border-gray-200 dark:border-gray-700">
                                <div className="flex items-center text-gray-500 dark:text-gray-400 mb-2">
                                    <FileText size={18} className="mr-3" />
                                    <span className="text-sm">Note</span>
                                </div>
                                <p className="text-gray-900 dark:text-white text-sm bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700 italic">
                                    "{debt.note}"
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Transaction History Section */}
                    {debt.transactions && debt.transactions.length > 0 && (
                        <div className="mb-4">
                            <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                                <History size={12} /> History
                            </h4>
                            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                                <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-40 overflow-y-auto custom-scrollbar">
                                    {debt.transactions.map((t) => (
                                        <div key={t.id} className="p-3 flex justify-between items-center text-sm">
                                            <div>
                                                <p className="font-medium text-gray-800 dark:text-gray-200">{t.note || (t.type === 'increase' ? 'Added amount' : 'Reduced amount')}</p>
                                                <p className="text-xs text-gray-400">{new Date(t.date).toLocaleDateString()}</p>
                                            </div>
                                            <span className={`font-bold ${
                                                t.type === 'increase' 
                                                ? (isBorrowed ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400') 
                                                : (isBorrowed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')
                                            }`}>
                                                {t.type === 'increase' ? '+' : '-'}₹{t.amount}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <button 
                        onClick={handleToggle}
                        className={`w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]
                        ${debt.isSettled 
                            ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300' 
                            : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700'
                        }`}
                    >
                        {debt.isSettled ? (
                            <>
                                <X size={20} />
                                Mark as Unsettled
                            </>
                        ) : (
                            <>
                                <CheckCircle2 size={20} />
                                Mark as {isBorrowed ? 'Paid' : 'Received'}
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
