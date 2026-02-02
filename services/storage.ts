import { AppData, Transaction, Budget, TimeRange, DebtRecord, SavingsGoal } from '../types';
import { INITIAL_TRANSACTIONS, DEFAULT_BUDGETS, DEFAULT_CATEGORIES } from '../constants';
import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';
import { db } from './firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

// --- PDF Export Logic (Client Side) ---

export const getDateRangeLabel = (timeRange: TimeRange, customStart?: string, customEnd?: string): string => {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = { month: 'short', year: 'numeric' };

  switch (timeRange) {
    case 'this-month':
      return now.toLocaleDateString('default', { month: 'long', year: 'numeric' });
    case 'last-month': {
      const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return d.toLocaleDateString('default', { month: 'long', year: 'numeric' });
    }
    case 'last-3-months': {
      const start = new Date(now);
      start.setMonth(now.getMonth() - 3);
      return `${start.toLocaleDateString('default', options)} - ${now.toLocaleDateString('default', options)}`;
    }
    case 'last-6-months': {
      const start = new Date(now);
      start.setMonth(now.getMonth() - 6);
      return `${start.toLocaleDateString('default', options)} - ${now.toLocaleDateString('default', options)}`;
    }
    case 'last-1-year': {
      const start = new Date(now);
      start.setFullYear(now.getFullYear() - 1);
      return `${start.toLocaleDateString('default', options)} - ${now.toLocaleDateString('default', options)}`;
    }
    case 'custom':
      if (customStart && customEnd) {
         return `${new Date(customStart).toLocaleDateString(undefined, {dateStyle: 'medium'})} - ${new Date(customEnd).toLocaleDateString(undefined, {dateStyle: 'medium'})}`;
      }
      return 'Custom Range';
    case 'all-time':
      return 'All History';
    default:
      return '';
  }
};

export const exportTransactionsToPDF = (
  transactions: Transaction[], 
  title: string = "Financial Report", 
  filenamePrefix: string = "report",
  filterLabel: string = ""
) => {
  const doc = new jsPDF();

  const tableColumn = ["Date", "Type", "Category", "Amount", "Description", "Method"];
  const tableRows: any[] = [];

  // Sort by date descending
  const sortedTxns = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  sortedTxns.forEach(transaction => {
    const transactionData = [
      new Date(transaction.date).toLocaleDateString(),
      transaction.type,
      transaction.category,
      transaction.amount.toFixed(2),
      transaction.description,
      transaction.paymentMethod
    ];
    tableRows.push(transactionData);
  });

  // Add Header
  doc.setFontSize(18);
  doc.setTextColor(40);
  doc.text(title, 14, 15);
  
  let startY = 30;

  if (filterLabel) {
    doc.setFontSize(11);
    doc.setTextColor(60);
    doc.text(`Period: ${filterLabel}`, 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 28);
    startY = 35;
  } else {
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 22);
  }

  // Generate Table
  autoTable(doc, {
    startY: startY,
    head: [tableColumn],
    body: tableRows,
    theme: 'grid',
    headStyles: { 
      fillColor: [59, 130, 246], // Blue-500
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: { 
      fontSize: 9,
      cellPadding: 3
    },
    alternateRowStyles: { 
      fillColor: [243, 244, 246] // Gray-100
    },
    columnStyles: {
      3: { halign: 'right', fontStyle: 'bold' } // Align amount to right
    },
    didParseCell: function(data) {
        if (data.section === 'body' && data.column.index === 3) {
            const type = data.row.raw[1];
            if (type === 'income') {
                data.cell.styles.textColor = [22, 163, 74]; // Green-600
            } else {
                data.cell.styles.textColor = [220, 38, 38]; // Red-600
            }
        }
    }
  });

  doc.save(`${filenamePrefix}_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportDebtsToPDF = (debts: DebtRecord[]) => {
  const doc = new jsPDF();
  const tableColumn = ["Type", "Person", "Amount", "Status", "Due Date", "Note", "Date Created"];
  const tableRows: any[] = [];

  debts.forEach(debt => {
    const row = [
      debt.type === 'borrowed' ? 'I Owe' : 'Owed to Me',
      debt.personName,
      debt.amount.toFixed(2),
      debt.isSettled ? 'Settled' : 'Active',
      debt.dueDate ? new Date(debt.dueDate).toLocaleDateString() : '-',
      debt.note || '-',
      new Date(debt.date).toLocaleDateString()
    ];
    tableRows.push(row);
  });

  doc.setFontSize(18);
  doc.setTextColor(40);
  doc.text("Debts Report", 14, 15);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 22);

  autoTable(doc, {
    startY: 30,
    head: [tableColumn],
    body: tableRows,
    theme: 'grid',
    headStyles: { 
      fillColor: [59, 130, 246], // Blue-500
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: { 
      fontSize: 9,
      cellPadding: 3
    },
    didParseCell: function(data) {
        if (data.section === 'body' && data.column.index === 2) {
             const type = data.row.raw[0];
             if (type === 'I Owe') {
                 data.cell.styles.textColor = [220, 38, 38]; // Red
             } else {
                 data.cell.styles.textColor = [22, 163, 74]; // Green
             }
        }
    }
  });

  doc.save(`debts_report_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportSavingsToPDF = (savings: SavingsGoal[]) => {
  const doc = new jsPDF();
  let finalY = 30;

  doc.setFontSize(18);
  doc.setTextColor(40);
  doc.text("Savings & Pots Report", 14, 15);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 22);

  if (savings.length === 0) {
      doc.text("No savings pots found.", 14, 30);
      doc.save(`savings_report_${new Date().toISOString().split('T')[0]}.pdf`);
      return;
  }

  // Summary Table
  const summaryCols = ["Pot Name", "Current Balance", "Target", "Status"];
  const summaryRows = savings.map(s => [
      s.name,
      s.savedAmount.toFixed(2),
      s.targetAmount ? s.targetAmount.toFixed(2) : 'None',
      s.targetAmount ? `${((s.savedAmount / s.targetAmount) * 100).toFixed(1)}%` : '-'
  ]);

  autoTable(doc, {
      startY: 30,
      head: [summaryCols],
      body: summaryRows,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] }, // Green
      didDrawPage: (d) => {
          finalY = d.cursor.y;
      }
  });

  finalY = (doc as any).lastAutoTable.finalY + 15;

  // Detailed Logs for each Pot
  savings.forEach(pot => {
      // Check if we need a new page
      if (finalY > 250) {
          doc.addPage();
          finalY = 20;
      }

      doc.setFontSize(14);
      doc.setTextColor(0);
      doc.text(`History: ${pot.name}`, 14, finalY);
      finalY += 7;

      if (!pot.logs || pot.logs.length === 0) {
          doc.setFontSize(10);
          doc.setTextColor(100);
          doc.text("No transactions recorded.", 14, finalY);
          finalY += 15;
      } else {
          const logCols = ["Date", "Type", "Amount", "Description"];
          const logRows = pot.logs.map(l => [
              new Date(l.date).toLocaleDateString(),
              l.type === 'deposit' ? 'Deposit' : 'Withdrawal',
              l.amount.toFixed(2),
              l.description
          ]);

          autoTable(doc, {
              startY: finalY,
              head: [logCols],
              body: logRows,
              theme: 'striped',
              styles: { fontSize: 9 },
              headStyles: { fillColor: [107, 114, 128] }, // Gray
              didParseCell: function(data) {
                if (data.section === 'body' && data.column.index === 2) {
                     const type = data.row.raw[1];
                     if (type === 'Withdrawal') {
                         data.cell.styles.textColor = [220, 38, 38]; // Red
                     } else {
                         data.cell.styles.textColor = [22, 163, 74]; // Green
                     }
                }
            },
              didDrawPage: (d) => {
                  finalY = d.cursor.y;
              }
          });
          
          finalY = (doc as any).lastAutoTable.finalY + 15;
      }
  });

  doc.save(`savings_report_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Helper to get all YYYY-MM keys in a range
const getMonthKeysInRange = (
  timeRange: TimeRange,
  customStart?: string,
  customEnd?: string,
  transactions: Transaction[] = []
): string[] => {
  const now = new Date();
  let start: Date;
  let end: Date = new Date(); // default to now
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
        if (transactions.length === 0) return [];
        const dates = transactions.map(t => new Date(t.date).getTime());
        start = new Date(Math.min(...dates));
        start.setDate(1); // align to start of month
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
  while (current <= end || (current.getMonth() === end.getMonth() && current.getFullYear() === end.getFullYear())) {
    const key = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`;
    if (!keys.includes(key)) keys.push(key);
    current.setMonth(current.getMonth() + 1);
    if (current.getFullYear() > end.getFullYear() + 1) break; 
  }
  return keys;
};

export const exportBudgetsToPDF = (
  budgets: Budget[], 
  transactions: Transaction[], 
  periodLabel: string = "Current Period",
  timeRange: TimeRange = 'this-month',
  customStart?: string,
  customEnd?: string
) => {
  const doc = new jsPDF();
  const tableColumn = ["Category", "Total Budget Limit", "Spent", "Remaining", "Usage %"];
  const tableRows: any[] = [];
  const monthKeys = getMonthKeysInRange(timeRange, customStart, customEnd, transactions);

  budgets.forEach(budget => {
    let effectiveLimit = 0;
    
    if (monthKeys.length === 0 && timeRange === 'this-month') {
        const k = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
        effectiveLimit = budget.history?.[k] ?? budget.limit;
    } else {
        monthKeys.forEach(key => {
            effectiveLimit += budget.history?.[key] ?? budget.limit;
        });
    }
    
    if (effectiveLimit === 0 && monthKeys.length === 0) {
        effectiveLimit = budget.limit;
    }
    
    const spent = transactions
      .filter(t => t.type === 'expense' && t.category === budget.category)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const remaining = effectiveLimit - spent;
    const percentage = effectiveLimit > 0 ? (spent / effectiveLimit) * 100 : 0;

    tableRows.push([
      budget.category,
      effectiveLimit.toFixed(2),
      spent.toFixed(2),
      remaining.toFixed(2),
      `${percentage.toFixed(1)}%`
    ]);
  });

  const dateRangeLabel = getDateRangeLabel(timeRange, customStart, customEnd);
  doc.setFontSize(18);
  doc.setTextColor(40);
  doc.text(`Budget Report: ${periodLabel}`, 14, 15);
  doc.setFontSize(11);
  doc.setTextColor(60);
  doc.text(`Period: ${dateRangeLabel}`, 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 28);

  autoTable(doc, {
    startY: 35,
    head: [tableColumn],
    body: tableRows,
    theme: 'grid',
    headStyles: { 
      fillColor: [249, 115, 22],
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: { 
      fontSize: 10,
      cellPadding: 4
    },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right', fontStyle: 'bold' },
      4: { halign: 'right' }
    },
    didParseCell: function(data) {
        if (data.section === 'body' && data.column.index === 3) {
            const val = parseFloat(data.cell.raw as string);
            if (val < 0) {
                data.cell.styles.textColor = [220, 38, 38];
            } else {
                data.cell.styles.textColor = [22, 163, 74];
            }
        }
    }
  });

  doc.save(`budget_report_${new Date().toISOString().split('T')[0]}.pdf`);
};

// --- Firestore Database Logic ---

// Helper to check for existing local storage data to migrate
const getLocalDataForMigration = (userId: string): AppData | null => {
  const BASE_STORAGE_KEY = 'student_fin_data_v2';
  const localKey = userId ? `${BASE_STORAGE_KEY}_${userId}` : BASE_STORAGE_KEY;
  const stored = localStorage.getItem(localKey);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Migration parse error", e);
    }
  }
  return null;
}

export const subscribeToUserData = (userId: string, onDataUpdate: (data: AppData) => void) => {
  if (!userId) return () => {};

  // Reference to the user's specific document: users/{userId}
  const userDocRef = doc(db, 'users', userId);

  const unsubscribe = onSnapshot(userDocRef, async (docSnap) => {
    if (docSnap.exists()) {
      // User data exists in Firestore
      const firestoreData = docSnap.data() as AppData;
      
      // Ensure migration of categories if old data format
      if (!firestoreData.categories || firestoreData.categories.length === 0) {
        firestoreData.categories = DEFAULT_CATEGORIES;
      }
      // Ensure migration of debts if old data format
      if (!firestoreData.debts) {
        firestoreData.debts = [];
      }
      // Ensure migration of notes if old data format
      if (!firestoreData.notes) {
        firestoreData.notes = [];
      }
      // Ensure migration of savings if old data format
      if (!firestoreData.savings) {
        firestoreData.savings = [];
      }
      // Ensure migration of subscriptions if old data format
      if (!firestoreData.subscriptions) {
        firestoreData.subscriptions = [];
      }

      onDataUpdate(firestoreData);
    } else {
      // New user (or migration needed)
      // Check if we have local storage data to migrate
      const localData = getLocalDataForMigration(userId);
      
      const initialData: AppData = localData || {
        transactions: INITIAL_TRANSACTIONS,
        budgets: DEFAULT_BUDGETS,
        categories: DEFAULT_CATEGORIES,
        debts: [],
        notes: [],
        savings: [],
        subscriptions: [],
        darkMode: false,
      };
      
      // If local data exists but doesn't have newer fields
      if (!initialData.debts) initialData.debts = [];
      if (!initialData.notes) initialData.notes = [];
      if (!initialData.savings) initialData.savings = [];
      if (!initialData.subscriptions) initialData.subscriptions = [];

      // Save initial data to Firestore
      try {
        await setDoc(userDocRef, initialData);
        // Note: setDoc will trigger onSnapshot again with the new data
      } catch (e) {
        console.error("Error creating user data in Firestore", e);
      }
    }
  }, (error) => {
    console.error("Firestore subscription error:", error);
  });

  return unsubscribe;
};

export const saveUserDataToFirestore = async (userId: string, data: AppData) => {
  if (!userId) return;
  try {
    const userDocRef = doc(db, 'users', userId);
    
    // Sanitize data to remove undefined values which Firestore rejects
    // JSON.parse(JSON.stringify(x)) strips out undefined properties
    const sanitizedData = JSON.parse(JSON.stringify(data));
    
    // Overwrite/Merge the document with new data
    await setDoc(userDocRef, sanitizedData, { merge: true });
  } catch (e) {
    console.error("Error saving to Firestore", e);
  }
};