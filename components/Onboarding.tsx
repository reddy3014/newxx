import React, { useState } from 'react';
import { X, ArrowRight, Check } from 'lucide-react';

interface OnboardingProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Welcome to EduSpend! 🎓",
      description: "The ultimate tool to manage your student budget, track expenses, and save money.",
      icon: "👋"
    },
    {
      title: "Track Expenses Easily",
      description: "Quickly add your daily spending and categorize them to see where your money goes.",
      icon: "💸"
    },
    {
      title: "Set Budgets",
      description: "Create monthly limits for different categories like Food and Entertainment to avoid overspending.",
      icon: "📊"
    },
    {
      title: "Analyze Habits",
      description: "View detailed charts and trends to understand your financial health over time.",
      icon: "📈"
    }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
          <X size={20} />
        </button>

        <div className="mt-4 text-center">
          <div className="text-5xl mb-6">{steps[step].icon}</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{steps[step].title}</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">{steps[step].description}</p>
          
          <div className="flex justify-center space-x-2 mb-8">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-blue-600' : 'w-2 bg-gray-200 dark:bg-gray-700'}`}
              />
            ))}
          </div>

          <button
            onClick={() => {
              if (step < steps.length - 1) {
                setStep(step + 1);
              } else {
                onClose();
              }
            }}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center"
          >
            {step < steps.length - 1 ? (
              <>Next <ArrowRight size={20} className="ml-2" /></>
            ) : (
              <>Get Started <Check size={20} className="ml-2" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};