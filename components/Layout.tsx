import React, { useState } from 'react';
import { ViewState, UserProfile } from '../types';
import { LayoutDashboard, Receipt, PieChart, Wallet, Moon, Sun, Plus, GraduationCap, LogOut, Tag, Sparkles, X, User as UserIcon, Info, NotebookPen, Calendar, RotateCw } from 'lucide-react';
import { User } from 'firebase/auth';
import { AboutModal } from './AboutModal';

interface LayoutProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  children: React.ReactNode;
  darkMode: boolean;
  toggleDarkMode: () => void;
  onOpenAddModal: () => void;
  onLogout: () => void;
  user: User | null;
  userProfile?: UserProfile;
  onOpenCategoryManager: () => void;
  onOpenAIInsights: () => void;
  onOpenProfile: () => void;
  onOpenSubscriptionManager: () => void;
}

export const Layout: React.FC<LayoutProps> = ({
  currentView,
  onChangeView,
  children,
  darkMode,
  toggleDarkMode,
  onOpenAddModal,
  onLogout,
  user,
  userProfile,
  onOpenCategoryManager,
  onOpenAIInsights,
  onOpenProfile,
  onOpenSubscriptionManager
}) => {
  // Swipe detection state
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientY);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientY);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isSwipeUp = distance > 50; // Threshold for swipe up
    
    if (isSwipeUp) {
      onOpenAddModal();
    }
  };

  const handleLogoutClick = () => {
    if (window.confirm("Are you sure you want to sign out?")) {
      onLogout();
    }
  };

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => {
        onChangeView(view);
        setIsMobileSidebarOpen(false);
      }}
      className={`flex flex-col md:flex-row items-center md:space-x-3 p-2 md:px-4 md:py-3 rounded-lg transition-all duration-200 w-full md:w-auto text-left
        ${currentView === view 
          ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400' 
          : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
        }`}
    >
      <Icon size={24} strokeWidth={currentView === view ? 2.5 : 2} />
      <span className="text-xs md:text-sm font-medium mt-1 md:mt-0">{label}</span>
    </button>
  );

  const SidebarNavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => {
        onChangeView(view);
        setIsMobileSidebarOpen(false);
      }}
      className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 text-left mb-1 group
        ${currentView === view 
          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-semibold shadow-sm' 
          : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
        }`}
    >
      <Icon size={20} strokeWidth={currentView === view ? 2.5 : 2} className={`transition-transform duration-200 ${currentView === view ? 'scale-110' : 'group-hover:scale-110'}`} />
      <span className="text-sm">{label}</span>
      {currentView === view && (
         <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400"></div>
      )}
    </button>
  );

  const SidebarContent = () => (
    <>
        <div className="p-6 pb-2 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg shadow-md shadow-blue-600/20">
                <GraduationCap size={24} />
            </div>
            <div className="flex flex-col">
                <h1 className="text-2xl font-bold tracking-tight leading-none">
                    <span className="text-gray-900 dark:text-white">Edu</span><span className="text-blue-600 dark:text-blue-400">Spend</span>
                </h1>
            </div>
          </div>
          {/* Close button for mobile */}
          <button 
            onClick={() => setIsMobileSidebarOpen(false)} 
            className="md:hidden p-2 text-gray-500 dark:text-gray-400"
          >
            <X size={24} />
          </button>
        </div>

        {/* Profile Section - Clickable */}
        <div className="px-6 py-4">
            <button 
                onClick={() => {
                    onOpenProfile();
                    setIsMobileSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 dark:bg-gray-700/50 dark:hover:bg-gray-700 rounded-xl border border-gray-100 dark:border-gray-700 transition-colors group"
            >
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold text-lg shrink-0 group-hover:scale-105 transition-transform">
                    {userProfile?.name ? userProfile.name.charAt(0).toUpperCase() : (user?.email?.charAt(0).toUpperCase() || <UserIcon size={20} />)}
                </div>
                <div className="overflow-hidden text-left">
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                        {userProfile?.name || user?.displayName || 'Student'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {user?.email}
                    </p>
                </div>
            </button>
        </div>

        {/* Navigation / Tools */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          
          <div className="pt-2 pb-2">
             <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Menu</p>
             <SidebarNavItem view="dashboard" icon={LayoutDashboard} label="Dashboard" />
             <SidebarNavItem view="transactions" icon={Receipt} label="Transactions" />
             <SidebarNavItem view="calendar" icon={Calendar} label="Calendar" />
             <SidebarNavItem view="analytics" icon={PieChart} label="Charts" />
             <SidebarNavItem view="budget" icon={Wallet} label="Budget" />
             <SidebarNavItem view="debts" icon={NotebookPen} label="Debts & Savings" />
          </div>

          <div className="pt-4 pb-2">
            <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tools</p>
            
            <button
                onClick={() => {
                    onOpenAIInsights();
                    setIsMobileSidebarOpen(false);
                }}
                className="w-full flex items-center md:space-x-3 p-2 md:px-4 md:py-3 rounded-lg transition-all duration-200 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 text-left group"
            >
                <div className="relative">
                    <Sparkles size={24} className="text-indigo-500 group-hover:text-indigo-600 group-hover:scale-110 transition-transform" />
                </div>
                <div className="flex flex-col ml-3 md:ml-0">
                    <span className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">AI Insights</span>
                </div>
            </button>

            <button
                onClick={() => {
                    onOpenSubscriptionManager();
                    setIsMobileSidebarOpen(false);
                }}
                className="w-full flex items-center md:space-x-3 p-2 md:px-4 md:py-3 rounded-lg transition-all duration-200 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 text-left group"
            >
                <div className="relative">
                    <RotateCw size={24} className="text-blue-500 group-hover:text-blue-600 group-hover:scale-110 transition-transform" />
                </div>
                <div className="flex flex-col ml-3 md:ml-0">
                    <span className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">Subscriptions</span>
                </div>
            </button>

            <button
                onClick={() => {
                    onOpenCategoryManager();
                    setIsMobileSidebarOpen(false);
                }}
                className="w-full flex items-center md:space-x-3 p-2 md:px-4 md:py-3 rounded-lg transition-all duration-200 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 text-left group"
            >
                <div className="relative">
                    <Tag size={24} strokeWidth={2} className="text-emerald-500 group-hover:text-emerald-600 group-hover:scale-110 transition-transform" />
                </div>
                <div className="flex flex-col ml-3 md:ml-0">
                    <span className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400">Categories</span>
                </div>
            </button>

            <button
                onClick={() => {
                    setIsAboutModalOpen(true);
                    setIsMobileSidebarOpen(false);
                }}
                className="w-full flex items-center md:space-x-3 p-2 md:px-4 md:py-3 rounded-lg transition-all duration-200 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 text-left group"
            >
                <div className="relative">
                    <Info size={24} strokeWidth={2} className="text-sky-500 group-hover:text-sky-600 group-hover:scale-110 transition-transform" />
                </div>
                <div className="flex flex-col ml-3 md:ml-0">
                    <span className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400">About</span>
                </div>
            </button>
          </div>
        </nav>

        <div className="p-6 space-y-3">
            <button 
                onClick={onOpenAddModal}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl flex items-center justify-center space-x-2 font-semibold shadow-lg shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
                <Plus size={20} />
                <span>Add Expense</span>
            </button>

            <div className="flex gap-2">
                <button 
                    onClick={toggleDarkMode} 
                    className="flex-1 p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 flex justify-center"
                >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <button 
                    onClick={handleLogoutClick}
                    className="flex-[2] bg-gray-50 hover:bg-red-50 text-gray-700 hover:text-red-600 dark:bg-gray-700/50 dark:hover:bg-red-900/20 dark:text-gray-300 dark:hover:text-red-400 py-2.5 rounded-xl flex items-center justify-center space-x-2 font-medium transition-colors border border-transparent hover:border-red-100 dark:hover:border-red-900/30"
                >
                    <LogOut size={18} />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    </>
  );

  return (
    <div className={`min-h-screen flex flex-col md:flex-row ${darkMode ? 'dark' : ''}`}>
      {/* Mobile Header */}
      <div className="md:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center sticky top-0 z-20">
        <button 
            onClick={() => setIsMobileSidebarOpen(true)}
            className="flex items-center space-x-2 active:scale-95 transition-transform"
        >
            <div className="bg-blue-600 text-white p-1.5 rounded-lg shadow-sm">
                <GraduationCap size={18} />
            </div>
            <div className="flex flex-col items-start">
                <h1 className="text-xl font-bold tracking-tight leading-none">
                    <span className="text-gray-900 dark:text-white">Edu</span><span className="text-blue-600 dark:text-blue-400">Spend</span>
                </h1>
            </div>
        </button>
        <div className="flex items-center space-x-2">
            <button onClick={onOpenAIInsights} className="p-2 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400">
                <Sparkles size={20} />
            </button>
            <button onClick={handleLogoutClick} className="p-2 rounded-full bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400">
                <LogOut size={20} />
            </button>
        </div>
      </div>

      {/* Mobile Drawer Sidebar Overlay */}
      {isMobileSidebarOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setIsMobileSidebarOpen(false)}></div>
              <aside className="absolute inset-y-0 left-0 w-3/4 max-w-xs bg-white dark:bg-gray-800 shadow-2xl flex flex-col animate-slide-right h-full">
                  <SidebarContent />
              </aside>
          </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 overflow-y-auto h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-5xl mx-auto animate-fade-in">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-around p-2 pb-safe z-30">
        <NavItem view="dashboard" icon={LayoutDashboard} label="Home" />
        <NavItem view="transactions" icon={Receipt} label="List" />
        
        <div className="relative -top-6">
           <button 
                onClick={onOpenAddModal}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                className="bg-blue-600 text-white p-4 rounded-full shadow-lg shadow-blue-600/30 flex items-center justify-center transform transition-transform hover:scale-110 active:scale-95 border-4 border-gray-50 dark:border-gray-900"
            >
                <Plus size={28} strokeWidth={3} />
            </button>
        </div>

        <NavItem view="debts" icon={NotebookPen} label="Notes" />
        <NavItem view="budget" icon={Wallet} label="Budget" />
      </div>

      <AboutModal isOpen={isAboutModalOpen} onClose={() => setIsAboutModalOpen(false)} />
    </div>
  );
};