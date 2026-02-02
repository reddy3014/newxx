import React from 'react';
import { X, GraduationCap, Heart, Instagram, Mail, ShieldCheck, Zap, PieChart, Linkedin } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden relative animate-scale-in flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-blue-600 to-indigo-600 shrink-0"></div>
        
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 p-2 rounded-full bg-black/10 hover:bg-black/20 text-white/80 hover:text-white transition-colors z-10 backdrop-blur-md"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center pt-12 px-8 pb-8 text-center relative z-0 overflow-y-auto custom-scrollbar">
            {/* Logo */}
            <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-3xl shadow-xl flex items-center justify-center mb-4 transform -rotate-6 hover:rotate-0 transition-transform duration-500 border-4 border-white dark:border-gray-700 shrink-0">
                <GraduationCap size={48} className="text-blue-600 dark:text-blue-400" />
            </div>

            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">EduSpend</h2>
            <div className="flex items-center gap-2 mb-6">
                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                    v1.2.0
                </span>
                <span className="text-xs text-gray-400">•</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">Student Edition</span>
            </div>

            <p className="text-gray-600 dark:text-gray-300 mb-8 text-base leading-relaxed">
                EduSpend is designed to empower students to take control of their financial journey. Whether you're managing a monthly allowance, tracking daily expenses, or saving for something special, we've got you covered.
            </p>

            {/* Features Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mb-8 text-left">
                <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-lg">
                            <Zap size={16} />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">Smart Tracking</h4>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Instantly record transactions with smart categorization.</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-700">
                     <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg">
                            <ShieldCheck size={16} />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">Secure Data</h4>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Your data is stored locally and securely in the cloud.</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-700">
                     <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-lg">
                            <PieChart size={16} />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">Visual Analytics</h4>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Understand your spending habits with beautiful charts.</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-700">
                     <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg">
                            <Heart size={16} />
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">Student First</h4>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Built specifically for the unique needs of students.</p>
                </div>
            </div>

            <div className="w-full h-px bg-gray-100 dark:bg-gray-700 mb-6"></div>

            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Connect with Developer</h3>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center w-full mb-8">
                <a 
                    href="https://www.instagram.com/chandratejas_reddy?igsh=MTljN25kMjhjY2c5Mw==" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-6 py-2.5 text-pink-600 bg-pink-50 hover:bg-pink-100 dark:bg-pink-900/20 dark:hover:bg-pink-900/30 rounded-xl transition-all hover:scale-105 font-medium text-sm"
                >
                    <Instagram size={18} />
                    <span>Instagram</span>
                </a>
                <a 
                    href="https://www.linkedin.com/in/chandra-tejas-reddy-52b7812a8?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-6 py-2.5 text-sky-700 bg-sky-50 hover:bg-sky-100 dark:bg-sky-900/20 dark:hover:bg-sky-900/30 rounded-xl transition-all hover:scale-105 font-medium text-sm"
                >
                    <Linkedin size={18} />
                    <span>LinkedIn</span>
                </a>
                <a 
                    href="mailto:nschandratejas@gmail.com"
                    className="flex items-center justify-center gap-2 px-6 py-2.5 text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 rounded-xl transition-all hover:scale-105 font-medium text-sm"
                >
                    <Mail size={18} />
                    <span>Email</span>
                </a>
            </div>
            
            <div className="text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    Developed and managed by <span className="text-gray-700 dark:text-gray-300">Chandra Tejas</span>
                </p>
                <p className="text-[10px] text-gray-300 dark:text-gray-600 mt-1">
                    &copy; {new Date().getFullYear()} EduSpend. All rights reserved.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};