import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { DebtRecord, DebtType, NoteRecord, SavingsGoal, SavingsLog } from '../types';
import { Plus, Trash2, CheckCircle2, X, AlertCircle, ArrowUpRight, ArrowDownLeft, Calendar, User, IndianRupee, StickyNote, FileText, PiggyBank, Target, TrendingUp, Edit2, Minus, History, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';
import { DebtDetails } from './DebtDetails';
import { exportDebtsToPDF, exportSavingsToPDF } from '../services/storage';

interface DebtTrackerProps {
  debts: DebtRecord[];
  notes: NoteRecord[];
  savings: SavingsGoal[];
  onAddDebt: (debt: Omit<DebtRecord, 'id'>) => void;
  onUpdateDebt: (debt: DebtRecord) => void;
  onDeleteDebt: (id: string) => void;
  onToggleSettled: (id: string) => void;
  onAddNote: (note: Omit<NoteRecord, 'id'>) => void;
  onDeleteNote: (id: string) => void;
  onAddSavings: (goal: Omit<SavingsGoal, 'id'>) => void;
  onUpdateSavings: (goal: SavingsGoal) => void;
  onDeleteSavings: (id: string) => void;
}

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const DebtTracker: React.FC<DebtTrackerProps> = ({ 
  debts, 
  notes, 
  savings,
  onAddDebt,
  onUpdateDebt,
  onDeleteDebt, 
  onToggleSettled,
  onAddNote,
  onDeleteNote,
  onAddSavings,
  onUpdateSavings,
  onDeleteSavings
}) => {
  const [activeTab, setActiveTab] = useState<'debts' | 'savings' | 'notes'>('debts');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  // Selection State
  const [selectedDebt, setSelectedDebt] = useState<DebtRecord | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Debt Form State
  const [type, setType] = useState<DebtType>('borrowed');
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');

  // Note Form State
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  // Savings Form State
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('0');
  const [goalColor, setGoalColor] = useState(COLORS[0]);
  const [goalIcon, setGoalIcon] = useState('💰');

  // Savings Transaction State
  const [isSavingsTxnModalOpen, setIsSavingsTxnModalOpen] = useState(false);
  const [activeSavingsId, setActiveSavingsId] = useState<string | null>(null);
  const [savingsTxnType, setSavingsTxnType] = useState<'deposit' | 'withdraw'>('deposit');
  const [savingsTxnAmount, setSavingsTxnAmount] = useState('');
  const [savingsTxnDesc, setSavingsTxnDesc] = useState('');
  const [expandedSavingsId, setExpandedSavingsId] = useState<string | null>(null);

  const activeDebts = useMemo(() => debts.filter(d => !d.isSettled), [debts]);
  const settledDebts = useMemo(() => debts.filter(d => d.isSettled), [debts]);
  
  const displayedDebts = showHistory ? settledDebts : activeDebts;
  
  const stats = useMemo(() => {
    const iOwe = activeDebts
      .filter(d => d.type === 'borrowed')
      .reduce((sum, d) => sum + d.amount, 0);
    
    const owedToMe = activeDebts
      .filter(d => d.type === 'lent')
      .reduce((sum, d) => sum + d.amount, 0);

    return { iOwe, owedToMe };
  }, [activeDebts]);

  const savingsTotal = useMemo(() => {
    return savings.reduce((sum, s) => sum + s.savedAmount, 0);
  }, [savings]);

  const openAddModal = () => {
    setEditingId(null);
    setPersonName('');
    setAmount('');
    setDueDate('');
    setNote('');
    setType('borrowed');
    setNoteTitle('');
    setNoteContent('');
    
    setGoalName('');
    setTargetAmount('');
    setSavedAmount('0');
    setGoalColor(COLORS[0]);
    setGoalIcon('💰');

    setIsModalOpen(true);
  };

  const openEditDebtModal = (debt: DebtRecord) => {
    setEditingId(debt.id);
    setPersonName(debt.personName);
    setAmount(debt.amount.toString());
    setDueDate(debt.dueDate || '');
    setNote(debt.note || '');
    setType(debt.type);
    setActiveTab('debts');
    setIsModalOpen(true);
  };

  const openEditSavingsModal = (goal: SavingsGoal) => {
    setEditingId(goal.id);
    setGoalName(goal.name);
    setTargetAmount(goal.targetAmount ? goal.targetAmount.toString() : '');
    setSavedAmount(goal.savedAmount.toString());
    setGoalColor(goal.color);
    setGoalIcon(goal.icon);
    setIsModalOpen(true);
  };

  const openSavingsTxnModal = (id: string, type: 'deposit' | 'withdraw') => {
    setActiveSavingsId(id);
    setSavingsTxnType(type);
    setSavingsTxnAmount('');
    setSavingsTxnDesc('');
    setIsSavingsTxnModalOpen(true);
  };

  const handleDebtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName || !amount) return;

    const baseData = {
      type,
      personName,
      amount: parseFloat(amount),
      isSettled: editingId ? (debts.find(d => d.id === editingId)?.isSettled || false) : false,
      date: editingId ? (debts.find(d => d.id === editingId)?.date || new Date().toISOString()) : new Date().toISOString()
    };

    const debtData = {
      ...baseData,
      ...(dueDate ? { dueDate } : {}),
      ...(note ? { note } : {})
    } as DebtRecord;

    if (editingId) {
        onUpdateDebt({ ...debtData, id: editingId });
    } else {
        onAddDebt(debtData);
    }

    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle || !noteContent) return;

    onAddNote({
      title: noteTitle,
      content: noteContent,
      date: new Date().toISOString()
    });

    setIsModalOpen(false);
    setNoteTitle('');
    setNoteContent('');
  };

  const handleSavingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName) return;

    const goalData = {
        name: goalName,
        targetAmount: targetAmount ? parseFloat(targetAmount) : undefined,
        savedAmount: parseFloat(savedAmount) || 0,
        color: goalColor,
        icon: goalIcon,
        date: new Date().toISOString(),
        logs: editingId ? (savings.find(s => s.id === editingId)?.logs || []) : []
    };

    if (editingId) {
        onUpdateSavings({ ...goalData, id: editingId });
    } else {
        onAddSavings(goalData);
    }
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSavingsTransactionSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!activeSavingsId || !savingsTxnAmount) return;
      
      const goal = savings.find(s => s.id === activeSavingsId);
      if (!goal) return;

      const amount = parseFloat(savingsTxnAmount);
      const newLog: SavingsLog = {
          id: generateId(),
          date: new Date().toISOString(),
          amount: amount,
          type: savingsTxnType,
          description: savingsTxnDesc || (savingsTxnType === 'deposit' ? 'Deposit' : 'Withdrawal')
      };

      const newAmount = savingsTxnType === 'deposit' 
          ? goal.savedAmount + amount
          : Math.max(0, goal.savedAmount - amount);

      const updatedLogs = [newLog, ...(goal.logs || [])];

      onUpdateSavings({
          ...goal,
          savedAmount: newAmount,
          logs: updatedLogs
      });

      setIsSavingsTxnModalOpen(false);
      setSavingsTxnAmount('');
      setSavingsTxnDesc('');
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Debts, Savings & Notes</h2>
          <p className="text-gray-500 dark:text-gray-400">Manage debts, savings pots and notes.</p>
        </div>
        
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl self-start md:self-auto">
            <button
                onClick={() => setActiveTab('debts')}
                className={`px-3 py-2 rounded-lg text-sm font-bold transition-all ${
                    activeTab === 'debts'
                    ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
            >
                Debts
            </button>
            <button
                onClick={() => setActiveTab('savings')}
                className={`px-3 py-2 rounded-lg text-sm font-bold transition-all ${
                    activeTab === 'savings'
                    ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
            >
                Savings
            </button>
            <button
                onClick={() => setActiveTab('notes')}
                className={`px-3 py-2 rounded-lg text-sm font-bold transition-all ${
                    activeTab === 'notes'
                    ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
            >
                Notes
            </button>
        </div>
      </div>

      {/* --- DEBTS TAB CONTENT --- */}
      {activeTab === 'debts' && (
        <div className="space-y-6 animate-fade-in">
            {/* Toolbar */}
            <div className="flex justify-end gap-3 flex-wrap">
                 <button 
                    onClick={() => exportDebtsToPDF(debts)}
                    className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
                 >
                    <Download size={16} />
                    <span>Export</span>
                 </button>
                 <button
                    onClick={() => setShowHistory(!showHistory)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                        showHistory 
                        ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800' 
                        : 'bg-white text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
                    }`}
                 >
                    {showHistory ? 'View Active' : 'View History'}
                 </button>
                 <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
                 >
                    <Plus size={18} />
                    <span>Add Debt</span>
                 </button>
            </div>

            {/* Stats Cards */}
            {!showHistory && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">I Owe (Liability)</p>
                            <h3 className="text-2xl font-bold text-red-600 dark:text-red-400">
                                ₹<AnimatedCounter value={stats.iOwe} formatter={formatCurrency} />
                            </h3>
                        </div>
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl">
                            <ArrowDownLeft size={24} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Owed to Me (Asset)</p>
                            <h3 className="text-2xl font-bold text-green-600 dark:text-green-400">
                                ₹<AnimatedCounter value={stats.owedToMe} formatter={formatCurrency} />
                            </h3>
                        </div>
                        <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl">
                            <ArrowUpRight size={24} />
                        </div>
                    </div>
                </div>
            )}

            {/* Debt List */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-700/20">
                    <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        {showHistory ? <CheckCircle2 size={18} className="text-gray-400" /> : <AlertCircle size={18} className="text-blue-500" />}
                        {showHistory ? 'Settled Records' : 'Active Debts'}
                    </h3>
                    <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                        {displayedDebts.length}
                    </span>
                </div>

                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {displayedDebts.length === 0 ? (
                        <div className="p-12 text-center text-gray-400 dark:text-gray-500">
                            <FileText size={48} className="mx-auto mb-3 opacity-20" />
                            <p>No {showHistory ? 'settled' : 'active'} records found.</p>
                        </div>
                    ) : (
                        displayedDebts.map((debt, index) => (
                            <div 
                                key={debt.id} 
                                onClick={() => setSelectedDebt(debt)}
                                className="p-3 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors flex items-center justify-between gap-3 animate-enter cursor-pointer group"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-sm
                                        ${debt.type === 'borrowed' ? 'bg-red-500' : 'bg-green-500'}`}
                                    >
                                        {debt.personName.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                                                {debt.personName}
                                            </h4>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                             <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap ${
                                                debt.type === 'borrowed' 
                                                    ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-300' 
                                                    : 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-300'
                                            }`}>
                                                {debt.type === 'borrowed' ? 'Owe' : 'Owes'}
                                            </span>
                                            {debt.dueDate && (
                                                <span className="flex items-center whitespace-nowrap text-orange-600 dark:text-orange-400 text-[10px]">
                                                    <Calendar size={10} className="mr-0.5" />
                                                    {new Date(debt.dueDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    <span className={`text-sm sm:text-base font-bold whitespace-nowrap ${
                                        debt.type === 'borrowed' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                                    }`}>
                                        ₹{debt.amount.toFixed(0)}
                                    </span>
                                    
                                    <button 
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleSettled(debt.id);
                                        }}
                                        className={`p-1.5 rounded-lg transition-colors border ${
                                            debt.isSettled 
                                            ? 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:border-gray-600' 
                                            : 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900/30'
                                        }`}
                                    >
                                        {debt.isSettled ? <X size={16} /> : <CheckCircle2 size={16} />}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
      )}

      {/* --- SAVINGS TAB CONTENT --- */}
      {activeTab === 'savings' && (
        <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center bg-indigo-600 text-white p-6 rounded-2xl shadow-lg shadow-indigo-600/20">
                <div>
                   <p className="text-indigo-100 text-sm font-medium mb-1">Total Savings</p>
                   <h3 className="text-3xl font-bold">₹<AnimatedCounter value={savingsTotal} formatter={formatCurrency} /></h3>
                </div>
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                   <PiggyBank size={32} />
                </div>
             </div>

             <div className="flex justify-between items-center">
                 <h3 className="font-bold text-gray-800 dark:text-white">Your Savings Pots</h3>
                 <div className="flex gap-2">
                    <button 
                        onClick={() => exportSavingsToPDF(savings)}
                        className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
                    >
                        <Download size={16} />
                        <span className="hidden sm:inline">Export</span>
                    </button>
                    <button
                        onClick={openAddModal}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        <Plus size={18} />
                        <span>New Pot</span>
                    </button>
                 </div>
             </div>

             {savings.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center text-gray-400 dark:text-gray-500 border border-dashed border-gray-200 dark:border-gray-700">
                    <Target size={48} className="mx-auto mb-3 opacity-20" />
                    <p>Create a pot to track your savings!</p>
                </div>
             ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savings.map((goal, index) => {
                        const isExpanded = expandedSavingsId === goal.id;
                        return (
                            <div 
                                key={goal.id}
                                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 animate-enter group overflow-hidden"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div 
                                                className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                                                style={{ backgroundColor: `${goal.color}20` }}
                                            >
                                                {goal.icon}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 dark:text-white text-lg">{goal.name}</h4>
                                                {goal.targetAmount && (
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">Target: ₹{goal.targetAmount}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button 
                                                onClick={() => openEditSavingsModal(goal)}
                                                className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button 
                                                onClick={() => {
                                                    if (window.confirm('Delete this savings pot?')) onDeleteSavings(goal.id);
                                                }}
                                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Current Balance</p>
                                        <h3 className="text-3xl font-bold text-gray-900 dark:text-white">₹{goal.savedAmount}</h3>
                                    </div>

                                    <div className="flex gap-3 mb-2">
                                        <button 
                                            onClick={() => openSavingsTxnModal(goal.id, 'withdraw')}
                                            className="flex-1 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Minus size={16} /> Withdraw
                                        </button>
                                        <button 
                                            onClick={() => openSavingsTxnModal(goal.id, 'deposit')}
                                            className="flex-1 py-3 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 font-bold text-sm hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Plus size={16} /> Deposit
                                        </button>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={() => setExpandedSavingsId(isExpanded ? null : goal.id)}
                                    className="w-full py-2 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700 text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                    {isExpanded ? <ChevronUp size={14} className="mr-1"/> : <ChevronDown size={14} className="mr-1"/>}
                                    {isExpanded ? 'Hide History' : 'View History'}
                                </button>

                                {isExpanded && (
                                    <div className="bg-gray-50 dark:bg-gray-900/30 border-t border-gray-100 dark:border-gray-700 p-4 animate-slide-up">
                                        <h5 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                                            <History size={12} /> Recent Transactions
                                        </h5>
                                        <div className="space-y-3 max-h-48 overflow-y-auto custom-scrollbar">
                                            {(!goal.logs || goal.logs.length === 0) ? (
                                                <p className="text-xs text-center text-gray-400 italic py-2">No transactions yet.</p>
                                            ) : (
                                                goal.logs.map((log) => (
                                                    <div key={log.id} className="flex justify-between items-center text-sm">
                                                        <div className="flex flex-col">
                                                            <span className="font-medium text-gray-800 dark:text-gray-200">{log.description}</span>
                                                            <span className="text-[10px] text-gray-400">{new Date(log.date).toLocaleDateString()}</span>
                                                        </div>
                                                        <span className={`font-bold ${log.type === 'deposit' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                            {log.type === 'deposit' ? '+' : '-'}₹{log.amount}
                                                        </span>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
             )}
        </div>
      )}

      {/* --- NOTES TAB CONTENT --- */}
      {activeTab === 'notes' && (
        <div className="space-y-6 animate-fade-in">
             <div className="flex justify-end">
                <button
                    onClick={() => {
                        setNoteTitle('');
                        setNoteContent('');
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
                 >
                    <Plus size={18} />
                    <span>Add Note</span>
                 </button>
             </div>

             {notes.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center text-gray-400 dark:text-gray-500 border border-dashed border-gray-200 dark:border-gray-700">
                    <StickyNote size={48} className="mx-auto mb-3 opacity-20" />
                    <p>No notes yet. Add one to remember something!</p>
                </div>
             ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {notes.map((note, index) => (
                        <div 
                            key={note.id}
                            className="bg-yellow-50 dark:bg-yellow-900/20 p-5 rounded-2xl shadow-sm border border-yellow-100 dark:border-yellow-900/30 flex flex-col h-full animate-enter group relative hover:shadow-md transition-shadow"
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-gray-900 dark:text-white line-clamp-1">{note.title}</h4>
                                <button 
                                    onClick={() => {
                                        if (window.confirm("Delete this note?")) {
                                            onDeleteNote(note.id);
                                        }
                                    }}
                                    className="p-1.5 -mr-2 -mt-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap flex-grow mb-4">
                                {note.content}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                                {new Date(note.date).toLocaleDateString()}
                            </p>
                        </div>
                    ))}
                </div>
             )}
        </div>
      )}

      {/* --- DETAILS MODAL --- */}
      <DebtDetails 
        debt={selectedDebt}
        isOpen={!!selectedDebt}
        onClose={() => setSelectedDebt(null)}
        onEdit={openEditDebtModal}
        onDelete={onDeleteDebt}
        onToggleSettled={onToggleSettled}
        onUpdateDebt={onUpdateDebt}
      />

      {/* --- SAVINGS TRANSACTION MODAL --- */}
      {isSavingsTxnModalOpen && createPortal(
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
              <div className="bg-white dark:bg-gray-800 w-full max-w-sm rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden p-6 animate-slide-up">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                         {savingsTxnType === 'deposit' ? <Plus size={20} className="text-green-500" /> : <Minus size={20} className="text-red-500" />}
                         {savingsTxnType === 'deposit' ? 'Deposit Money' : 'Withdraw Money'}
                      </h3>
                      <button onClick={() => setIsSavingsTxnModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                          <X size={20} />
                      </button>
                  </div>
                  
                  <form onSubmit={handleSavingsTransactionSubmit} className="space-y-4">
                      <div>
                          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Amount</label>
                          <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <IndianRupee size={18} className="text-gray-400" />
                                </div>
                                <input
                                    type="number"
                                    required
                                    autoFocus
                                    value={savingsTxnAmount}
                                    onChange={(e) => setSavingsTxnAmount(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white text-xl font-bold"
                                    placeholder="0"
                                />
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Description</label>
                          <input
                                type="text"
                                required
                                value={savingsTxnDesc}
                                onChange={(e) => setSavingsTxnDesc(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                                placeholder={savingsTxnType === 'deposit' ? "e.g. From Salary, Gift" : "e.g. For Laptop, Trip"}
                          />
                      </div>
                      <button
                        type="submit"
                        className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-[0.98] ${
                            savingsTxnType === 'deposit' ? 'bg-green-600 hover:bg-green-700 shadow-green-600/20' : 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                        }`}
                      >
                        Confirm {savingsTxnType === 'deposit' ? 'Deposit' : 'Withdrawal'}
                      </button>
                  </form>
              </div>
          </div>,
          document.body
      )}

      {/* --- ADD/EDIT MAIN MODAL - Rendered via Portal --- */}
      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh] animate-slide-up">
                
                {/* Drag handle */}
                <div className="sm:hidden w-full flex justify-center pt-3 pb-1 shrink-0">
                    <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                </div>

                <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700 shrink-0">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                        {activeTab === 'debts' ? (editingId ? 'Edit Debt Record' : 'Add Debt Record') : 
                         activeTab === 'savings' ? (editingId ? 'Edit Pot Details' : 'New Savings Pot') :
                         'Add New Note'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                        <X size={20} />
                    </button>
                </div>

                {/* Form Content - Scrollable */}
                <div className="p-6 overflow-y-auto flex-1">
                    {activeTab === 'debts' ? (
                        /* Debt Form */
                        <form id="debt-form" onSubmit={handleDebtSubmit} className="space-y-5">
                            <div className="grid grid-cols-2 gap-3 p-1 bg-gray-100 dark:bg-gray-700 rounded-xl">
                                <button
                                    type="button"
                                    onClick={() => setType('borrowed')}
                                    className={`py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                                        type === 'borrowed' 
                                        ? 'bg-white dark:bg-gray-600 text-red-500 shadow-sm' 
                                        : 'text-gray-500 dark:text-gray-400'
                                    }`}
                                >
                                    <ArrowDownLeft size={16} />
                                    I Borrowed
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setType('lent')}
                                    className={`py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                                        type === 'lent' 
                                        ? 'bg-white dark:bg-gray-600 text-green-500 shadow-sm' 
                                        : 'text-gray-500 dark:text-gray-400'
                                    }`}
                                >
                                    <ArrowUpRight size={16} />
                                    I Lent
                                </button>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Person Name</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <User size={18} className="text-gray-400" />
                                    </div>
                                    <input 
                                        type="text" 
                                        required
                                        value={personName}
                                        onChange={(e) => setPersonName(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                                        placeholder={type === 'borrowed' ? "Who did you borrow from?" : "Who did you lend to?"}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Amount</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <IndianRupee size={18} className="text-gray-400" />
                                    </div>
                                    <input 
                                        type="number" 
                                        required
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white text-lg font-semibold"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Due Date (Optional)</label>
                                    <input 
                                        type="date" 
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Note (Optional)</label>
                                <input 
                                    type="text" 
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white text-sm"
                                    placeholder="Reason for borrowing/lending..."
                                />
                            </div>
                        </form>
                    ) : activeTab === 'savings' ? (
                        /* Savings Form */
                        <form id="savings-form" onSubmit={handleSavingsSubmit} className="space-y-5">
                            <div className="flex gap-3">
                                <div className="w-16">
                                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Icon</label>
                                    <input 
                                        type="text" 
                                        value={goalIcon}
                                        onChange={e => setGoalIcon(e.target.value)}
                                        className="w-full text-center py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white text-xl"
                                        maxLength={2}
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Pot Name</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={goalName}
                                        onChange={e => setGoalName(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                                        placeholder="e.g. New Laptop"
                                    />
                                </div>
                            </div>

                            {/* Only show initial amount when creating new */}
                            {!editingId && (
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Initial Balance</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <IndianRupee size={16} className="text-gray-400" />
                                        </div>
                                        <input 
                                            type="number" 
                                            value={savedAmount}
                                            onChange={e => setSavedAmount(e.target.value)}
                                            className="w-full pl-8 pr-3 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white font-semibold"
                                        />
                                    </div>
                                </div>
                            )}

                             <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Target Amount (Optional)</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Target size={16} className="text-gray-400" />
                                    </div>
                                    <input 
                                        type="number" 
                                        value={targetAmount}
                                        onChange={e => setTargetAmount(e.target.value)}
                                        className="w-full pl-8 pr-3 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                                        placeholder="Set a goal?"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Color Tag</label>
                                <div className="flex flex-wrap gap-3">
                                    {COLORS.map(color => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() => setGoalColor(color)}
                                            className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${goalColor === color ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-800 scale-110' : ''}`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </form>
                    ) : (
                        /* Note Form */
                        <form id="note-form" onSubmit={handleNoteSubmit} className="space-y-5">
                             <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Title</label>
                                <input 
                                    type="text" 
                                    required
                                    value={noteTitle}
                                    onChange={(e) => setNoteTitle(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white font-semibold"
                                    placeholder="Note Title"
                                />
                            </div>

                             <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Content</label>
                                <textarea 
                                    required
                                    value={noteContent}
                                    onChange={(e) => setNoteContent(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white text-sm min-h-[150px]"
                                    placeholder="Write your note here..."
                                />
                            </div>
                        </form>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shrink-0 pb-6 sm:pb-4">
                     <button
                        type="submit"
                        form={activeTab === 'debts' ? 'debt-form' : activeTab === 'savings' ? 'savings-form' : 'note-form'}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98]"
                    >
                        {activeTab === 'debts' ? (editingId ? 'Update Record' : 'Save Debt Record') : 
                         activeTab === 'savings' ? (editingId ? 'Update Pot' : 'Create Pot') :
                         'Save Note'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
      )}
    </div>
  );
};