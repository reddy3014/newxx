import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { Analytics } from './components/Analytics';
import { BudgetView } from './components/BudgetView';
import { TransactionForm } from './components/TransactionForm';
import { TransactionDetails } from './components/TransactionDetails';
import { Onboarding } from './components/Onboarding';
import { AuthScreen } from './components/AuthScreen';
import { CategoryManager } from './components/CategoryManager';
import { AIInsights } from './components/AIInsights';
import { ProfileCompletion } from './components/ProfileCompletion';
import { ProfileModal } from './components/ProfileModal';
import { DebtTracker } from './components/DebtTracker';
import { SpendingCalendar } from './components/SpendingCalendar';
import { SubscriptionManager } from './components/SubscriptionManager';
import { Transaction, ViewState, AppData, TimeRange, CategoryItem, UserProfile, DebtRecord, NoteRecord, SavingsGoal, DebtTransaction, Subscription } from './types';
import { subscribeToUserData, saveUserDataToFirestore } from './services/storage';
import { auth } from './services/firebase';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { Loader2 } from 'lucide-react';

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [data, setData] = useState<AppData | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [viewingTransaction, setViewingTransaction] = useState<Transaction | null>(null);
  
  // New Modals
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);

  // Global Filter State
  const [timeRange, setTimeRange] = useState<TimeRange>('this-month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  // Handle Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && currentUser.emailVerified) {
        setUser(currentUser);
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Initialize Data Subscription (Firestore)
  useEffect(() => {
    if (user) {
      // Subscribe to real-time updates from Firestore
      const unsubscribe = subscribeToUserData(user.uid, (firestoreData) => {
        setData(firestoreData);
        // Apply dark mode class based on cloud data
        if (firestoreData.darkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      });

      // Check for first time visit (local storage flag specific to this user device)
      const hasSeenOnboarding = localStorage.getItem(`student_fin_onboarding_seen_${user.uid}`);
      if (!hasSeenOnboarding) {
        setIsOnboardingOpen(true);
      }

      return () => unsubscribe();
    } else {
      setData(null);
    }
  }, [user]);

  // Helper to persist state to Firestore
  const persistData = (newData: AppData) => {
    // Optimistic Update
    setData(newData);
    if (user) {
      saveUserDataToFirestore(user.uid, newData);
    }
  };

  const filteredTransactions = useMemo(() => {
    if (!data) return [];
    const now = new Date();
    
    return data.transactions.filter(t => {
      const d = new Date(t.date);
      
      switch (timeRange) {
        case 'this-month':
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        case 'last-month': {
          const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
          return d >= lastMonth && d <= lastMonthEnd;
        }
        case 'last-3-months': {
          const start = new Date(now);
          start.setMonth(now.getMonth() - 3);
          start.setHours(0, 0, 0, 0);
          return d >= start && d <= now;
        }
        case 'last-6-months': {
          const start = new Date(now);
          start.setMonth(now.getMonth() - 6);
          start.setHours(0, 0, 0, 0);
          return d >= start && d <= now;
        }
        case 'last-1-year': {
          const start = new Date(now);
          start.setFullYear(now.getFullYear() - 1);
          start.setHours(0, 0, 0, 0);
          return d >= start && d <= now;
        }
        case 'all-time':
          return true;
        case 'custom': {
          if (!customStart || !customEnd) return true;
          const start = new Date(customStart);
          const end = new Date(customEnd);
          end.setHours(23, 59, 59, 999);
          return d >= start && d <= end;
        }
        default:
          return true;
      }
    });
  }, [data, timeRange, customStart, customEnd]);

  const toggleDarkMode = () => {
    if (data) {
      const newData = { ...data, darkMode: !data.darkMode };
      persistData(newData);
    }
  };

  const handleCloseOnboarding = () => {
    setIsOnboardingOpen(false);
    if (user) {
      localStorage.setItem(`student_fin_onboarding_seen_${user.uid}`, 'true');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setData(null);
      setCurrentView('dashboard');
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  const handleAddTransaction = (newTxn: Omit<Transaction, 'id'>) => {
    if (!data) return;
    
    let updatedTransactions;
    if (editingTransaction) {
      // Edit existing
      updatedTransactions = data.transactions.map(t => 
        t.id === editingTransaction.id ? { ...newTxn, id: t.id } : t
      );
      if (viewingTransaction && viewingTransaction.id === editingTransaction.id) {
        setViewingTransaction({ ...newTxn, id: editingTransaction.id });
      }
      setEditingTransaction(null);
    } else {
      // Add new
      const transaction: Transaction = {
        ...newTxn,
        id: generateId(),
      };
      updatedTransactions = [transaction, ...data.transactions];
    }

    persistData({ ...data, transactions: updatedTransactions });
  };

  const handleDeleteTransaction = (id: string) => {
    if (data) {
      const updatedTransactions = data.transactions.filter(t => t.id !== id);
      persistData({ ...data, transactions: updatedTransactions });
      
      if (viewingTransaction && viewingTransaction.id === id) {
        setViewingTransaction(null);
      }
    }
  };

  const handleEditInit = (t: Transaction) => {
    setEditingTransaction(t);
    setIsModalOpen(true);
  };

  const handleTransactionClick = (t: Transaction) => {
    setViewingTransaction(t);
  };

  const handleUpdateBudget = (category: string, limit: number, type: 'default' | 'specific', month?: string) => {
    if (!data) return;
    const exists = data.budgets.find(b => b.category === category);
    let newBudgets;
    
    if (exists) {
        newBudgets = data.budgets.map(b => {
            if (b.category === category) {
                if (type === 'default') {
                    return { ...b, limit };
                } else if (type === 'specific' && month) {
                    return {
                        ...b,
                        history: { ...(b.history || {}), [month]: limit }
                    };
                }
            }
            return b;
        });
    } else {
        // Create new budget if it doesn't exist
        const newBudget = { 
            category, 
            limit: type === 'default' ? limit : 0,
            history: type === 'specific' && month ? { [month]: limit } : {}
        };
        newBudgets = [...data.budgets, newBudget];
    }
    
    persistData({ ...data, budgets: newBudgets });
  };

  const handleAddCategory = (newCat: CategoryItem) => {
    if (!data) return;
    const newCategories = [...data.categories, newCat];
    persistData({ ...data, categories: newCategories });
  };

  const handleDeleteCategory = (name: string) => {
    if (!data) return;
    const newCategories = data.categories.filter(c => c.name !== name);
    persistData({ ...data, categories: newCategories });
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    if (data) {
      const newData = { ...data, profile };
      persistData(newData);
    }
  };

  const handleAddDebt = (debt: Omit<DebtRecord, 'id'>) => {
    if (!data) return;

    // Check for existing debt with exact name match and same type
    const existingDebtIndex = (data.debts || []).findIndex(d => 
        d.personName.toLowerCase().trim() === debt.personName.toLowerCase().trim() && 
        d.type === debt.type
    );

    const transaction: DebtTransaction = {
        id: generateId(),
        date: debt.date,
        amount: debt.amount,
        type: 'increase', // Initial creation is an increase in debt/lent amount
        note: debt.note || 'Initial Record'
    };

    if (existingDebtIndex >= 0) {
        // MERGE LOGIC
        const existingDebt = data.debts[existingDebtIndex];
        const newTotal = existingDebt.amount + debt.amount;
        const newHistory = [transaction, ...(existingDebt.transactions || [])];
        
        const updatedDebt = {
            ...existingDebt,
            amount: newTotal,
            isSettled: false, // Re-open if it was settled
            transactions: newHistory,
            // Update metadata to latest activity
            date: new Date().toISOString(), 
            note: debt.note ? debt.note : existingDebt.note // Update note if provided
        };

        const updatedDebts = [...(data.debts || [])];
        updatedDebts[existingDebtIndex] = updatedDebt;
        persistData({ ...data, debts: updatedDebts });

    } else {
        // CREATE NEW LOGIC
        const newDebt: DebtRecord = { 
            ...debt, 
            id: generateId(),
            transactions: [transaction] 
        };
        const updatedDebts = [newDebt, ...(data.debts || [])];
        persistData({ ...data, debts: updatedDebts });
    }
  };

  const handleUpdateDebt = (debt: DebtRecord) => {
    if (!data) return;
    const updatedDebts = (data.debts || []).map(d => 
        d.id === debt.id ? debt : d
    );
    persistData({ ...data, debts: updatedDebts });
  };

  const handleDeleteDebt = (id: string) => {
    if (!data) return;
    const updatedDebts = (data.debts || []).filter(d => d.id !== id);
    persistData({ ...data, debts: updatedDebts });
  };

  const handleToggleDebtSettled = (id: string) => {
    if (!data) return;
    const updatedDebts = (data.debts || []).map(d => 
        d.id === id ? { ...d, isSettled: !d.isSettled } : d
    );
    persistData({ ...data, debts: updatedDebts });
  };

  const handleAddNote = (note: Omit<NoteRecord, 'id'>) => {
    if (!data) return;
    const newNote = { ...note, id: generateId() };
    const updatedNotes = [newNote, ...(data.notes || [])];
    persistData({ ...data, notes: updatedNotes });
  };

  const handleDeleteNote = (id: string) => {
    if (!data) return;
    const updatedNotes = (data.notes || []).filter(n => n.id !== id);
    persistData({ ...data, notes: updatedNotes });
  };

  const handleAddSavings = (goal: Omit<SavingsGoal, 'id'>) => {
    if (!data) return;
    const newGoal = { ...goal, id: generateId() };
    const updatedSavings = [newGoal, ...(data.savings || [])];
    persistData({ ...data, savings: updatedSavings });
  };

  const handleUpdateSavings = (goal: SavingsGoal) => {
    if (!data) return;
    const updatedSavings = (data.savings || []).map(s => 
        s.id === goal.id ? goal : s
    );
    persistData({ ...data, savings: updatedSavings });
  };

  const handleDeleteSavings = (id: string) => {
    if (!data) return;
    const updatedSavings = (data.savings || []).filter(s => s.id !== id);
    persistData({ ...data, savings: updatedSavings });
  };

  const handleAddSubscription = (sub: Omit<Subscription, 'id'>) => {
    if (!data) return;
    const newSub = { ...sub, id: generateId() };
    const updatedSubs = [...(data.subscriptions || []), newSub];
    persistData({ ...data, subscriptions: updatedSubs });
  };

  const handleDeleteSubscription = (id: string) => {
    if (!data) return;
    const updatedSubs = (data.subscriptions || []).filter(s => s.id !== id);
    persistData({ ...data, subscriptions: updatedSubs });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-500">
        <Loader2 size={32} className="animate-spin text-blue-600 mb-2" />
        <p className="text-sm">Loading EduSpend...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (!data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-500">
        <Loader2 size={32} className="animate-spin text-blue-600 mb-2" />
        <p className="text-sm">Loading your data...</p>
      </div>
    );
  }

  // Check if profile is incomplete
  const isProfileIncomplete = !data.profile || !data.profile.isComplete;

  return (
    <>
      <Layout 
        currentView={currentView} 
        onChangeView={setCurrentView}
        darkMode={data.darkMode}
        toggleDarkMode={toggleDarkMode}
        onOpenAddModal={() => {
            setEditingTransaction(null);
            setIsModalOpen(true);
        }}
        onLogout={handleLogout}
        user={user}
        userProfile={data.profile}
        onOpenCategoryManager={() => setIsCategoryModalOpen(true)}
        onOpenAIInsights={() => setIsAIModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenSubscriptionManager={() => setIsSubscriptionModalOpen(true)}
      >
        {currentView === 'dashboard' && (
          <Dashboard 
            transactions={filteredTransactions} 
            allTransactions={data.transactions}
            budgets={data.budgets} 
            onChangeView={setCurrentView}
            timeRange={timeRange}
            setTimeRange={setTimeRange}
            customStart={customStart}
            setCustomStart={setCustomStart}
            customEnd={customEnd}
            setCustomEnd={setCustomEnd}
            categories={data.categories}
            user={user}
            userProfile={data.profile}
            onOpenAIInsights={() => setIsAIModalOpen(true)}
          />
        )}
        {currentView === 'transactions' && (
          <TransactionList 
            transactions={filteredTransactions} 
            budgets={data.budgets}
            onTransactionClick={handleTransactionClick}
            onDeleteTransaction={handleDeleteTransaction}
            timeRange={timeRange}
            setTimeRange={setTimeRange}
            customStart={customStart}
            setCustomStart={setCustomStart}
            customEnd={customEnd}
            setCustomEnd={setCustomEnd}
            categories={data.categories}
          />
        )}
        {currentView === 'analytics' && (
          <Analytics 
            transactions={filteredTransactions}
            allTransactions={data.transactions}
            categories={data.categories}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
            timeRange={timeRange}
            setTimeRange={setTimeRange}
            customStart={customStart}
            setCustomStart={setCustomStart}
            customEnd={customEnd}
            setCustomEnd={setCustomEnd}
          />
        )}
        {currentView === 'budget' && (
          <BudgetView 
            budgets={data.budgets} 
            transactions={filteredTransactions} 
            onUpdateBudget={handleUpdateBudget}
            timeRange={timeRange}
            setTimeRange={setTimeRange}
            customStart={customStart}
            setCustomStart={setCustomStart}
            customEnd={customEnd}
            setCustomEnd={setCustomEnd}
            categories={data.categories}
          />
        )}
        {currentView === 'debts' && (
          <DebtTracker 
            debts={data.debts || []}
            notes={data.notes || []}
            savings={data.savings || []}
            onAddDebt={handleAddDebt}
            onUpdateDebt={handleUpdateDebt}
            onDeleteDebt={handleDeleteDebt}
            onToggleSettled={handleToggleDebtSettled}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            onAddSavings={handleAddSavings}
            onUpdateSavings={handleUpdateSavings}
            onDeleteSavings={handleDeleteSavings}
          />
        )}
        {currentView === 'calendar' && (
          <SpendingCalendar 
            transactions={data.transactions}
            categories={data.categories}
          />
        )}
      </Layout>

      {/* Mandatory Profile Completion for New Users */}
      <ProfileCompletion 
        isOpen={isProfileIncomplete}
        onSave={handleUpdateProfile}
        initialEmail={user.email}
      />

      {/* Profile Viewer / Editor Modal */}
      <ProfileModal 
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={data.profile}
        firebaseUser={user}
        onUpdateProfile={handleUpdateProfile}
      />

      <TransactionForm 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleAddTransaction}
        onAddDebt={handleAddDebt}
        onUpdateSavings={handleUpdateSavings}
        savings={data.savings || []}
        initialData={editingTransaction}
        categories={data.categories}
      />

      <TransactionDetails
        transaction={viewingTransaction}
        isOpen={!!viewingTransaction}
        onClose={() => setViewingTransaction(null)}
        onEdit={handleEditInit}
        onDelete={handleDeleteTransaction}
        categories={data.categories}
      />

      {/* Global Category Manager Modal */}
      <CategoryManager 
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={data.categories}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      {/* Subscription Manager Modal */}
      <SubscriptionManager 
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        subscriptions={data.subscriptions || []}
        categories={data.categories}
        onAddSubscription={handleAddSubscription}
        onDeleteSubscription={handleDeleteSubscription}
      />

      {/* AI Insights Modal */}
      <AIInsights 
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        transactions={filteredTransactions}
        timeRange={timeRange}
        customStart={customStart}
        customEnd={customEnd}
        userName={data.profile?.name || user.displayName || 'Student'}
      />

      {/* Show Onboarding only if profile is complete to avoid stacking modals inappropriately, 
          though design wise completion comes first */}
      <Onboarding 
        isOpen={isOnboardingOpen && !isProfileIncomplete}
        onClose={handleCloseOnboarding}
      />
    </>
  );
}

export default App;
