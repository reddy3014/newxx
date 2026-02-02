import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Transaction, TimeRange } from '../types';
import { X, Sparkles, Lightbulb, TrendingUp, Brain, Loader2, AlertCircle } from 'lucide-react';
import { getDateRangeLabel } from '../services/storage';

interface AIInsightsProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  timeRange: TimeRange;
  customStart?: string;
  customEnd?: string;
  userName?: string;
}

export const AIInsights: React.FC<AIInsightsProps> = ({
  isOpen,
  onClose,
  transactions,
  timeRange,
  customStart,
  customEnd,
  userName
}) => {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      generateInsights();
    }
  }, [isOpen]);

  const generateInsights = async () => {
    if (transactions.length === 0) {
        setResponse("No transactions found for this period. Add some expenses to get insights!");
        return;
    }

    setLoading(true);
    setError(null);
    setResponse('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const simplifiedTxns = transactions.map(t => ({
        date: t.date.split('T')[0],
        category: t.category,
        amount: t.amount,
        type: t.type,
        desc: t.description
      }));

      const dateLabel = getDateRangeLabel(timeRange, customStart, customEnd);
      const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);

      const prompt = `
        You are a friendly, witty, and helpful financial advisor for a student named ${userName || 'Student'}.
        
        Analyze the following financial data for the period: ${dateLabel}.
        
        Data Summary:
        - Total Income: ₹${totalIncome}
        - Total Expense: ₹${totalExpense}
        - Net Balance: ₹${totalIncome - totalExpense}
        
        Transaction History (JSON):
        ${JSON.stringify(simplifiedTxns)}

        Please provide a response in valid HTML format (without markdown code blocks, just the inner HTML) with the following structure:
        
        <div class="space-y-6">
           <div class="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800">
              <h3 class="font-bold text-indigo-900 dark:text-indigo-300 flex items-center mb-2">
                 Financial Summary
              </h3>
              <p class="text-indigo-800 dark:text-indigo-200 text-sm leading-relaxed">
                 [Write a concise summary of their spending habits for this period. Be specific about where money went.]
              </p>
           </div>

           <div>
              <h3 class="font-bold text-gray-900 dark:text-white flex items-center mb-3">
                 Savings Opportunities
              </h3>
              <ul class="space-y-2">
                 [List 2-3 specific, actionable tips based on their actual categories. Wrap each in a <li class="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300"><span class="text-green-500 mt-0.5">•</span><span>...content...</span></li>]
              </ul>
           </div>

           <div>
              <h3 class="font-bold text-gray-900 dark:text-white flex items-center mb-3">
                 Motivation & Life Hacks
              </h3>
              <p class="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                 [A short motivational quote or a student-life hack related to money/budgeting.]
              </p>
           </div>
        </div>

        Keep the tone encouraging but realistic. Use Indian Rupees (₹) for currency.
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      const text = result.text;
      if (text) {
        // Strip markdown code blocks if present
        const cleanText = text.replace(/```html/g, '').replace(/```/g, '');
        setResponse(cleanText);
      } else {
        setResponse("No insights could be generated at this time.");
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate insights. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh] animate-slide-up">
        
        {/* Drag handle */}
        <div className="sm:hidden w-full flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
        </div>

        <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700 shrink-0 bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-yellow-300 animate-pulse" />
            <h3 className="text-xl font-bold">AI Financial Insight</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/20 text-white">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <Brain size={24} className="text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
              <p className="text-gray-500 dark:text-gray-400 font-medium animate-pulse text-center">
                Analyzing your {getDateRangeLabel(timeRange, customStart, customEnd)} transactions...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-64 text-center p-4">
              <AlertCircle size={48} className="text-red-500 mb-4" />
              <p className="text-gray-800 dark:text-white font-medium mb-2">Oops! Something went wrong.</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{error}</p>
              <button 
                onClick={generateInsights}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div 
                className="prose dark:prose-invert max-w-none animate-fade-in"
                dangerouslySetInnerHTML={{ __html: response }}
            />
          )}
        </div>
        
        <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-center">
           <p className="text-xs text-gray-400">
             Generated by AI based on your selected data range. Not professional financial advice.
           </p>
        </div>
      </div>
    </div>
  );
};