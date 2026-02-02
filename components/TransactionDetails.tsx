import React from 'react';
import { Transaction, CategoryItem } from '../types';
import { X, Calendar, CreditCard, Tag, Trash2, Edit2 } from 'lucide-react';

interface TransactionDetailsProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
  categories: CategoryItem[];
}

export const TransactionDetails: React.FC<TransactionDetailsProps> = ({
  transaction,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  categories
}) => {
  if (!isOpen || !transaction) return null;

  const category = transaction.type === 'income'
      ? { name: transaction.category || 'Income', icon: '💸', color: '#22C55E' }
      : (categories.find(c => c.name === transaction.category) || { name: 'Other', icon: '📦', color: '#6B7280' });

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      onDelete(transaction.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white dark:bg-gray-800 w-full max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl relative transform transition-transform animate-slide-up sm:animate-none flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle for mobile visual cue */}
        <div className="sm:hidden w-full flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
        </div>

        <div className="p-6">
            <div className="flex justify-between items-start mb-6">
                <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                    <X size={20} />
                </button>
                <div className="flex gap-2">
                    <button 
                        onClick={() => {
                            onEdit(transaction);
                            onClose();
                        }}
                        className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors font-medium text-sm"
                    >
                        <Edit2 size={16} />
                        <span>Edit</span>
                    </button>
                    <button 
                        onClick={handleDelete}
                        className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
            </div>

            <div className="text-center mb-8">
                <div 
                    className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 shadow-sm"
                    style={{ backgroundColor: `${category.color}20`, color: category.color }}
                >
                    {category.icon}
                </div>
                <h2 className={`text-3xl font-bold mb-1 ${transaction.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {transaction.type === 'expense' ? '-' : '+'}₹{Math.abs(transaction.amount).toFixed(2)}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">{transaction.description}</p>
            </div>

            <div className="space-y-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
                <div className="flex items-center justify-between p-2">
                    <div className="flex items-center text-gray-500 dark:text-gray-400">
                        <Calendar size={18} className="mr-3" />
                        <span className="text-sm">Date</span>
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                        {new Date(transaction.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                </div>
                
                <div className="flex items-center justify-between p-2 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center text-gray-500 dark:text-gray-400">
                        <Tag size={18} className="mr-3" />
                        <span className="text-sm">Category</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: category.color }}></div>
                        <span className="font-medium text-gray-900 dark:text-white">
                            {transaction.category}
                        </span>
                    </div>
                </div>

                <div className="flex items-center justify-between p-2 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center text-gray-500 dark:text-gray-400">
                        <CreditCard size={18} className="mr-3" />
                        <span className="text-sm">Payment Method</span>
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                        {transaction.paymentMethod}
                    </span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};