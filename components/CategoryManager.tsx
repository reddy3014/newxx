import React, { useState } from 'react';
import { CategoryItem } from '../types';
import { X, Plus, Trash2 } from 'lucide-react';

interface CategoryManagerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  onAddCategory: (category: CategoryItem) => void;
  onDeleteCategory: (name: string) => void;
}

const COLOR_PALETTE = [
  '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', 
  '#6366F1', '#14B8A6', '#84CC16', '#F43F5E', '#D946EF', '#64748B'
];

export const CategoryManager: React.FC<CategoryManagerProps> = ({
  isOpen,
  onClose,
  categories,
  onAddCategory,
  onDeleteCategory
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('📦');
  const [newCatColor, setNewCatColor] = useState(COLOR_PALETTE[0]);

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    onAddCategory({
      name: newCatName.trim(),
      icon: newCatIcon,
      color: newCatColor,
      isDefault: false
    });

    setNewCatName('');
    setNewCatIcon('📦');
    setNewCatColor(COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)]);
  };

  const handleDeleteClick = (e: React.MouseEvent, catName: string) => {
    e.stopPropagation();
    if (window.confirm(`Delete category "${catName}"? Transactions using this category will remain but might show missing icons.`)) {
      onDeleteCategory(catName);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh] animate-slide-up">
        
        {/* Drag handle for mobile visual cue */}
        <div className="sm:hidden w-full flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
        </div>

        <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700 shrink-0">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white">Manage Categories</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Add New */}
          <div className="bg-gray-50 dark:bg-gray-700/30 p-4 rounded-xl space-y-4">
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm">Create New Category</h4>
            <form onSubmit={handleCreateCategory} className="space-y-3">
              <div className="flex gap-3">
                <div className="w-16">
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Icon</label>
                  <input 
                    type="text" 
                    value={newCatIcon}
                    onChange={e => setNewCatIcon(e.target.value)}
                    className="w-full text-center py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-xl"
                    maxLength={2}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Name</label>
                  <input 
                    type="text" 
                    value={newCatName}
                    onChange={e => setNewCatName(e.target.value)}
                    placeholder="e.g. Gym, Pet, Rent"
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-2">Color</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PALETTE.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewCatColor(color)}
                      className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${newCatColor === color ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-800 scale-110' : ''}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <button 
                type="submit"
                disabled={!newCatName.trim()}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                <span>Add Category</span>
              </button>
            </form>
          </div>

          {/* List */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Existing Categories</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {categories.map((cat) => (
                <div key={cat.name} className="flex items-center justify-between p-3 bg-white dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700 rounded-xl group">
                  <div className="flex items-center gap-3">
                     <div 
                       className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                       style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                     >
                       {cat.icon}
                     </div>
                     <span className="font-medium text-gray-700 dark:text-gray-200">{cat.name}</span>
                  </div>
                  
                  {!cat.isDefault && (
                    <button 
                      type="button"
                      onClick={(e) => handleDeleteClick(e, cat.name)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Delete Category"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};