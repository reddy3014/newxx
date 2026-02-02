import React, { useState, useEffect, useRef } from 'react';
import { Transaction, TransactionType, CategoryItem, DebtRecord, DebtType, SavingsGoal, SavingsLog } from '../types';
import { X, Calendar, IndianRupee, AlignLeft, Banknote, Smartphone, User, ArrowDownLeft, ArrowUpRight, PiggyBank, Plus, Minus, Camera, Loader2, Mic } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id'>) => void;
  onAddDebt: (debt: Omit<DebtRecord, 'id'>) => void;
  onUpdateSavings: (goal: SavingsGoal) => void;
  initialData?: Transaction | null;
  categories: CategoryItem[];
  savings: SavingsGoal[];
}

const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const TransactionForm: React.FC<TransactionFormProps> = ({ 
    isOpen, 
    onClose, 
    onSave, 
    onAddDebt,
    onUpdateSavings,
    initialData, 
    categories,
    savings 
}) => {
  // Main Tab State
  const [activeTab, setActiveTab] = useState<'expense' | 'income' | 'debt' | 'savings'>('expense');

  // Common State
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  // Transaction Specific
  const [selectedCategory, setSelectedCategory] = useState<string>('Food');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Transfer' | 'Other' | 'UPI'>('UPI');

  // Debt Specific
  const [debtType, setDebtType] = useState<DebtType>('borrowed');
  const [personName, setPersonName] = useState('');
  const [debtDueDate, setDebtDueDate] = useState('');

  // Savings Specific
  const [selectedSavingsId, setSelectedSavingsId] = useState<string>('');
  const [savingsTxnType, setSavingsTxnType] = useState<'deposit' | 'withdraw'>('deposit');

  // AI Scanner State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isScanning, setIsScanning] = useState(false);

  // AI Voice State
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (initialData) {
      setActiveTab(initialData.type === 'income' ? 'income' : 'expense');
      setAmount(initialData.amount.toString());
      setSelectedCategory(initialData.category);
      setDate(new Date(initialData.date).toISOString().split('T')[0]);
      setDescription(initialData.description);
      setPaymentMethod(initialData.paymentMethod);
    } else {
      resetForm();
    }
  }, [initialData, isOpen, categories]);

  const resetForm = () => {
    setActiveTab('expense');
    setAmount('');
    const defaultCat = categories.length > 0 ? categories[0].name : 'Food';
    setSelectedCategory(defaultCat);
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setPaymentMethod('UPI');
    
    // Reset Debt
    setDebtType('borrowed');
    setPersonName('');
    setDebtDueDate('');

    // Reset Savings
    setSelectedSavingsId(savings.length > 0 ? savings[0].id : '');
    setSavingsTxnType('deposit');
  };

  // --- Voice Entry Logic ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processVoiceInput(audioBlob);
        stream.getTracks().forEach(track => track.stop()); // Stop mic
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please ensure permissions are granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsProcessingVoice(true);
    }
  };

  const processVoiceInput = async (audioBlob: Blob) => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        // Convert Blob to Base64
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
            const base64Audio = (reader.result as string).split(',')[1];
            
            const prompt = `
                Listen to this audio describing a financial transaction. 
                Extract the details.
                If the type is unclear, assume "expense".
            `;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: {
                    parts: [
                        { inlineData: { mimeType: 'audio/webm', data: base64Audio } },
                        { text: prompt }
                    ]
                },
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            amount: { type: Type.NUMBER },
                            category: { 
                                type: Type.STRING, 
                                description: `Match one of: ${categories.map(c => c.name).join(', ')} or "Other"` 
                            },
                            description: { type: Type.STRING },
                            paymentMethod: { 
                                type: Type.STRING,
                                description: 'One of: "Cash", "Card", "UPI", "Transfer", "Other"'
                            },
                            type: { 
                                type: Type.STRING,
                                description: '"expense" or "income"'
                            }
                        }
                    }
                }
            });

            const text = response.text;
            if (text) {
                try {
                    const data = JSON.parse(text);
                    
                    if (data.amount) setAmount(data.amount.toString());
                    if (data.description) setDescription(data.description);
                    if (data.category && categories.some(c => c.name === data.category)) {
                        setSelectedCategory(data.category);
                    }
                    if (data.paymentMethod) setPaymentMethod(data.paymentMethod);
                    if (data.type && (data.type === 'expense' || data.type === 'income')) {
                        setActiveTab(data.type);
                    }
                } catch (parseError) {
                    console.error("Failed to parse voice response", parseError);
                    alert("Could not understand the audio clearly. Please try again.");
                }
            }
            setIsProcessingVoice(false);
        };
    } catch (error) {
        console.error("Voice processing failed:", error);
        alert("Voice processing failed. Please check your connection and API Key.");
        setIsProcessingVoice(false);
    }
  };

  // --- Receipt Scan Logic ---
  const handleScanReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });

        const base64Data = base64.split(',')[1];
        const mimeType = file.type;

        const prompt = `
            Analyze this receipt image. Extract the Merchant Name (for description), Total Amount, Date (YYYY-MM-DD), and Category.
            Valid Categories: ${categories.map(c => c.name).join(', ')}. If unsure, use "Other".
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: {
                parts: [
                    { inlineData: { mimeType: mimeType, data: base64Data } },
                    { text: prompt }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        amount: { type: Type.NUMBER },
                        date: { type: Type.STRING, description: "YYYY-MM-DD" },
                        description: { type: Type.STRING, description: "Merchant Name" },
                        category: { type: Type.STRING }
                    }
                }
            }
        });

        const text = response.text;
        if (text) {
            const data = JSON.parse(text);
            
            if (data.amount) setAmount(data.amount.toString());
            if (data.date) setDate(data.date);
            if (data.description) setDescription(data.description);
            if (data.category && categories.some(c => c.name === data.category)) {
                setSelectedCategory(data.category);
            }
        }

    } catch (error) {
        console.error("AI Scan failed:", error);
        alert("Failed to scan receipt. Please enter details manually.");
    } finally {
        setIsScanning(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(parseFloat(amount))) return;
    const numAmount = parseFloat(amount);

    if (activeTab === 'expense' || activeTab === 'income') {
        onSave({
            amount: numAmount,
            category: activeTab === 'income' ? 'Income' : selectedCategory,
            date: new Date(date).toISOString(),
            description: description || (activeTab === 'income' ? 'Income' : 'Expense'),
            type: activeTab,
            paymentMethod
        });
    } else if (activeTab === 'debt') {
        if (!personName) {
            alert('Please enter a person name');
            return;
        }
        onAddDebt({
            type: debtType,
            personName,
            amount: numAmount,
            dueDate: debtDueDate || undefined,
            note: description,
            isSettled: false,
            date: new Date(date).toISOString()
        });
    } else if (activeTab === 'savings') {
        if (!selectedSavingsId) {
            alert('Please select a savings pot');
            return;
        }
        const goal = savings.find(s => s.id === selectedSavingsId);
        if (goal) {
            const newLog: SavingsLog = {
                id: generateId(),
                date: new Date(date).toISOString(),
                amount: numAmount,
                type: savingsTxnType,
                description: description || (savingsTxnType === 'deposit' ? 'Deposit' : 'Withdrawal')
            };
      
            const newTotal = savingsTxnType === 'deposit' 
                ? goal.savedAmount + numAmount
                : Math.max(0, goal.savedAmount - numAmount);
      
            onUpdateSavings({
                ...goal,
                savedAmount: newTotal,
                logs: [newLog, ...(goal.logs || [])]
            });
        }
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] animate-slide-up">
        {/* Drag handle for mobile visual cue */}
        <div className="sm:hidden w-full flex justify-center pt-3 pb-1">
          <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
        </div>

        <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700 shrink-0">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            {initialData ? 'Edit Transaction' : 'New Entry'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 pb-2">
            {!initialData ? (
                <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-xl mb-4 overflow-x-auto no-scrollbar">
                    <button
                        type="button"
                        onClick={() => setActiveTab('expense')}
                        className={`flex-1 py-2 px-3 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                            activeTab === 'expense' ? 'bg-white dark:bg-gray-600 text-red-500 shadow-sm' : 'text-gray-500 dark:text-gray-400'
                        }`}
                    >
                        Expense
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('income')}
                        className={`flex-1 py-2 px-3 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                            activeTab === 'income' ? 'bg-white dark:bg-gray-600 text-green-500 shadow-sm' : 'text-gray-500 dark:text-gray-400'
                        }`}
                    >
                        Income
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('debt')}
                        className={`flex-1 py-2 px-3 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                            activeTab === 'debt' ? 'bg-white dark:bg-gray-600 text-orange-500 shadow-sm' : 'text-gray-500 dark:text-gray-400'
                        }`}
                    >
                        Debt
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('savings')}
                        className={`flex-1 py-2 px-3 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                            activeTab === 'savings' ? 'bg-white dark:bg-gray-600 text-blue-500 shadow-sm' : 'text-gray-500 dark:text-gray-400'
                        }`}
                    >
                        Savings
                    </button>
                </div>
            ) : (
                <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-xl mb-4">
                    <button type="button" className={`flex-1 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-gray-600 ${initialData.type === 'expense' ? 'text-red-500' : 'text-green-500'} shadow-sm`}>
                        {initialData.type === 'expense' ? 'Expense' : 'Income'}
                    </button>
                </div>
            )}
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-5 overflow-y-auto custom-scrollbar">
          
          {/* AI Tools: Scan & Voice (Only for Expense/Income) */}
          {(activeTab === 'expense' || activeTab === 'income') && !initialData && (
             <div className="flex justify-center gap-3">
                <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleScanReceipt}
                />
                
                {/* Scan Button */}
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isScanning || isRecording || isProcessingVoice}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 rounded-full text-sm font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors border border-indigo-200 dark:border-indigo-800 disabled:opacity-50"
                >
                    {isScanning ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
                    {isScanning ? 'Scanning...' : 'Scan Receipt'}
                </button>

                {/* Voice Button */}
                <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isScanning || isProcessingVoice}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all border disabled:opacity-50 ${
                        isRecording 
                        ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 border-red-200 dark:border-red-800 animate-pulse' 
                        : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'
                    }`}
                >
                    {isProcessingVoice ? (
                        <Loader2 size={16} className="animate-spin" />
                    ) : (
                        <Mic size={16} className={isRecording ? 'animate-bounce' : ''} />
                    )}
                    {isRecording ? 'Listening...' : isProcessingVoice ? 'Processing...' : 'Voice Entry'}
                </button>
             </div>
          )}

          {/* DEBT TYPE TOGGLE */}
          {activeTab === 'debt' && (
             <div className="grid grid-cols-2 gap-3">
                <button
                    type="button"
                    onClick={() => setDebtType('borrowed')}
                    className={`py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 border ${
                        debtType === 'borrowed' 
                        ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400' 
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500'
                    }`}
                >
                    <ArrowDownLeft size={16} />
                    I Borrowed
                </button>
                <button
                    type="button"
                    onClick={() => setDebtType('lent')}
                    className={`py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 border ${
                        debtType === 'lent' 
                        ? 'bg-green-50 border-green-200 text-green-600 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400' 
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500'
                    }`}
                >
                    <ArrowUpRight size={16} />
                    I Lent
                </button>
             </div>
          )}

          {/* SAVINGS TYPE TOGGLE */}
          {activeTab === 'savings' && (
             <div className="grid grid-cols-2 gap-3">
                <button
                    type="button"
                    onClick={() => setSavingsTxnType('deposit')}
                    className={`py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 border ${
                        savingsTxnType === 'deposit' 
                        ? 'bg-green-50 border-green-200 text-green-600 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400' 
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500'
                    }`}
                >
                    <Plus size={16} />
                    Deposit
                </button>
                <button
                    type="button"
                    onClick={() => setSavingsTxnType('withdraw')}
                    className={`py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 border ${
                        savingsTxnType === 'withdraw' 
                        ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400' 
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500'
                    }`}
                >
                    <Minus size={16} />
                    Withdraw
                </button>
             </div>
          )}

          {/* AMOUNT FIELD - Universal */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Amount</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IndianRupee size={18} className="text-gray-400" />
              </div>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white text-lg font-semibold"
                placeholder="0.00"
                autoFocus={!initialData}
              />
            </div>
          </div>

          {/* DYNAMIC FIELDS BASED ON TAB */}
          
          {/* --- EXPENSE / INCOME FIELDS --- */}
          {(activeTab === 'expense' || activeTab === 'income') && (
            <>
                {/* Category Grid (Only for Expense) */}
                {activeTab === 'expense' && (
                    <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Category</label>
                    <div className="grid grid-cols-4 gap-2 mb-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                        {categories.map(cat => (
                        <button
                            key={cat.name}
                            type="button"
                            onClick={() => setSelectedCategory(cat.name)}
                            className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                            selectedCategory === cat.name
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                                : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 text-gray-600 dark:text-gray-400'
                            }`}
                        >
                            <span className="text-xl mb-1">{cat.icon}</span>
                            <span className="text-[10px] font-medium truncate w-full text-center">{cat.name}</span>
                        </button>
                        ))}
                    </div>
                    </div>
                )}

                {/* Date & Payment */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Date</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Calendar size={16} className="text-gray-400" />
                            </div>
                            <input
                            type="date"
                            required
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full pl-10 pr-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white text-sm"
                            />
                        </div>
                    </div>
                    <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Method</label>
                    <div className="flex gap-2 h-[42px]">
                        <button
                        type="button"
                        onClick={() => setPaymentMethod('Cash')}
                        className={`flex-1 flex items-center justify-center rounded-xl text-sm font-medium transition-all ${
                            paymentMethod === 'Cash'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                        >
                        <Banknote size={16} className="mr-1.5" />
                        Cash
                        </button>
                        <button
                        type="button"
                        onClick={() => setPaymentMethod('UPI')}
                        className={`flex-1 flex items-center justify-center rounded-xl text-sm font-medium transition-all ${
                            paymentMethod === 'UPI'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                        >
                        <Smartphone size={16} className="mr-1.5" />
                        UPI
                        </button>
                    </div>
                    </div>
                </div>
            </>
          )}

          {/* --- DEBT FIELDS --- */}
          {activeTab === 'debt' && (
             <>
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
                            placeholder={debtType === 'borrowed' ? "Who did you borrow from?" : "Who did you lend to?"}
                        />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Date Created</label>
                        <input
                            type="date"
                            required
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Due Date (Opt)</label>
                        <input
                            type="date"
                            value={debtDueDate}
                            onChange={(e) => setDebtDueDate(e.target.value)}
                            className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white text-sm"
                        />
                    </div>
                </div>
             </>
          )}

          {/* --- SAVINGS FIELDS --- */}
          {activeTab === 'savings' && (
             <>
                <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Select Pot</label>
                    {savings.length === 0 ? (
                        <div className="text-center p-4 border border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-500">
                            No savings pots found. Please create one in the Savings tab first.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto custom-scrollbar">
                            {savings.map(pot => (
                                <button
                                    key={pot.id}
                                    type="button"
                                    onClick={() => setSelectedSavingsId(pot.id)}
                                    className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all ${
                                        selectedSavingsId === pot.id
                                        ? 'bg-blue-50 border-blue-500 dark:bg-blue-900/30 dark:border-blue-500'
                                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                                    }`}
                                >
                                    <span className="text-xl">{pot.icon}</span>
                                    <div className="min-w-0">
                                        <p className={`text-xs font-bold truncate ${selectedSavingsId === pot.id ? 'text-blue-700 dark:text-blue-300' : 'text-gray-800 dark:text-white'}`}>{pot.name}</p>
                                        <p className="text-[10px] text-gray-500 dark:text-gray-400">₹{pot.savedAmount}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Date</label>
                    <input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white text-sm"
                    />
                </div>
             </>
          )}

          {/* Description (Common) */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Description / Note</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <AlignLeft size={16} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white text-sm"
                placeholder={
                    activeTab === 'debt' ? "Reason for borrowing/lending..." : 
                    activeTab === 'savings' ? "Source of funds / Reason..." :
                    "What was this for?"
                }
              />
            </div>
          </div>

          <button
            type="submit"
            className={`w-full text-white font-bold py-3.5 rounded-xl transition-all shadow-lg active:scale-[0.98] mt-2 mb-4 sm:mb-0
                ${activeTab === 'expense' ? 'bg-red-600 hover:bg-red-700 shadow-red-600/20' : 
                  activeTab === 'income' ? 'bg-green-600 hover:bg-green-700 shadow-green-600/20' : 
                  activeTab === 'debt' ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-600/20' : 
                  'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'}`}
          >
            {activeTab === 'expense' ? 'Save Expense' : 
             activeTab === 'income' ? 'Save Income' : 
             activeTab === 'debt' ? 'Add Debt Record' : 
             'Update Savings'}
          </button>
        </form>
      </div>
    </div>
  );
};