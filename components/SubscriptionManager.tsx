import React, { useState, useMemo } from 'react';
import { Subscription, CategoryItem } from '../types';
import { X, Plus, Trash2, Calendar, IndianRupee, RotateCw, CheckCircle2 } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

interface SubscriptionManagerProps {
  isOpen: boolean;
  onClose: () => void;
  subscriptions: Subscription[];
  categories: CategoryItem[];
  onAddSubscription: (sub: Omit<Subscription, 'id'>) => void;
  onDeleteSubscription: (id: string) => void;
}

const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const SubscriptionManager: React.FC<SubscriptionManagerProps> = ({
  isOpen,
  onClose,
  subscriptions,
  categories,
  onAddSubscription,
  onDeleteSubscription
}) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingDay, setBillingDay] = useState(1);
  const [category, setCategory] = useState(categories[0]?.name || 'Other');
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');

  const totalMonthlyCost = useMemo(() => {
    return subscriptions.reduce((acc, sub) => {
        if (!sub.active) return acc;
        return acc + (sub.cycle === 'monthly' ? sub.amount : sub.amount / 12);
    }, 0);
  }, [subscriptions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !amount) return;

    onAddSubscription({
        name,
        amount: parseFloat(amount),
        billingDay,
        category,
        cycle,
        active: true
    });

    // Reset
    setName('');
    setAmount('');
    setBillingDay(1);
    setCategory(categories[0]?.name || 'Other');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] animate-slide-up">
        
        {/* Drag handle */}
        <div className="sm:hidden w-full flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
        </div>

        <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700 shrink-0 bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
          <div className="flex items-center gap-2">
            <RotateCw size={20} className="text-white" />
            <h3 className="text-xl font-bold">Recurring Subscriptions</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/20 text-white">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
            
            {/* Total Cost Card */}
            <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-2xl mb-6 flex justify-between items-center border border-blue-100 dark:border-blue-800">
                <div>
                    <p className="text-xs font-bold text-blue-600 dark:text-blue-300 uppercase tracking-wide">Monthly Fixed Cost</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                        ₹<AnimatedCounter value={totalMonthlyCost} />
                    </h3>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-800 rounded-full text-blue-600 dark:text-blue-200">
                    <RotateCw size={24} />
                </div>
            </div>

            {/* List */}
            <div className="space-y-3 mb-8">
                {subscriptions.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 dark:text-gray-500 italic">
                        No subscriptions added yet.
                    </div>
                ) : (
                    subscriptions.map(sub => (
                        <div key={sub.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-700/30 border border-gray-100 dark:border-gray-700 rounded-xl shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-lg">
                                    {categories.find(c => c.name === sub.category)?.icon || '📅'}
                                </div>
                                <div>
                                    <p className="font-bold text-gray-900 dark:text-white text-sm">{sub.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {sub.cycle === 'monthly' ? 'Monthly' : 'Yearly'} • Day {sub.billingDay}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="font-bold text-gray-800 dark:text-gray-200 text-sm">₹{sub.amount}</span>
                                <button 
                                    onClick={() => onDeleteSubscription(sub.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add Form */}
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                <h4 className="font-bold text-gray-800 dark:text-white text-sm mb-3">Add New Subscription</h4>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <input 
                            type="text" 
                            placeholder="Name (e.g. Netflix)"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                            className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                         <div className="relative">
                            <input 
                                type="number" 
                                placeholder="Amount"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                required
                                className="w-full pl-6 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                            <IndianRupee size={12} className="absolute left-2 top-3 text-gray-400" />
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                        <select 
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                            className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm dark:text-white"
                        >
                            {categories.map(c => (
                                <option key={c.name} value={c.name}>{c.name}</option>
                            ))}
                        </select>
                        <select 
                            value={cycle}
                            onChange={e => setCycle(e.target.value as any)}
                            className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm dark:text-white"
                        >
                            <option value="monthly">Monthly</option>
                            <option value="yearly">Yearly</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Billing Day:</span>
                        <input 
                            type="number" 
                            min="1" max="31"
                            value={billingDay}
                            onChange={e => setBillingDay(parseInt(e.target.value))}
                            className="w-16 px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm dark:text-white text-center"
                        />
                    </div>

                    <button 
                        type="submit"
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-colors flex items-center justify-center gap-2"
                    >
                        <Plus size={16} /> Add Subscription
                    </button>
                </form>
            </div>
        </div>
      </div>
    </div>
  );
};
