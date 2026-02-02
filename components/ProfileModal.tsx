import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { User, X, MapPin, Building, Calendar, Mail, Edit2, Save, GraduationCap } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: UserProfile;
  firebaseUser: FirebaseUser | null;
  onUpdateProfile: (profile: UserProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ 
  isOpen, 
  onClose, 
  profile, 
  firebaseUser,
  onUpdateProfile 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserProfile>({
    name: '',
    age: '',
    institution: '',
    address: '',
    isComplete: false
  });

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
    // Reset editing state when modal opens/closes
    if (!isOpen) setIsEditing(false);
  }, [profile, isOpen]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...formData,
      isComplete: true
    });
    setIsEditing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white dark:bg-gray-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="relative">
            {/* Header / Banner */}
            <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            <button 
                onClick={onClose} 
                className="absolute top-4 right-4 p-2 rounded-full bg-black/20 text-white hover:bg-black/30 transition-colors backdrop-blur-sm"
            >
                <X size={20} />
            </button>
            
            {/* Avatar */}
            <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
                <div className="w-24 h-24 rounded-full bg-white dark:bg-gray-800 p-1.5 shadow-xl">
                    <div className="w-full h-full rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-300 text-3xl font-bold">
                        {formData.name ? formData.name.charAt(0).toUpperCase() : <User size={40} />}
                    </div>
                </div>
            </div>
        </div>

        <div className="pt-16 pb-8 px-8 flex-1 overflow-y-auto">
            {!isEditing ? (
                // View Mode
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                        {formData.name || 'Student'}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{firebaseUser?.email}</p>

                    <div className="space-y-4 text-left bg-gray-50 dark:bg-gray-700/30 rounded-2xl p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-400 shadow-sm shrink-0">
                                <Building size={18} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Institution</p>
                                <p className="text-gray-900 dark:text-white font-medium">{formData.institution || 'Not set'}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-400 shadow-sm shrink-0">
                                <Calendar size={18} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Age</p>
                                <p className="text-gray-900 dark:text-white font-medium">{formData.age || 'Not set'} years old</p>
                            </div>
                        </div>

                        {formData.address && (
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-400 shadow-sm shrink-0">
                                    <MapPin size={18} />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Address</p>
                                    <p className="text-gray-900 dark:text-white font-medium">{formData.address}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={() => setIsEditing(true)}
                        className="mt-6 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
                    >
                        <Edit2 size={16} />
                        <span>Edit Profile</span>
                    </button>
                </div>
            ) : (
                // Edit Mode
                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 ml-1">Full Name</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                         <div className="col-span-1">
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 ml-1">Age</label>
                            <input
                                type="number"
                                required
                                value={formData.age}
                                onChange={(e) => setFormData({...formData, age: e.target.value})}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                            />
                         </div>
                         <div className="col-span-2">
                             {/* Placeholder layout */}
                         </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 ml-1">Institution</label>
                        <input
                            type="text"
                            required
                            value={formData.institution}
                            onChange={(e) => setFormData({...formData, institution: e.target.value})}
                            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 ml-1">Address</label>
                        <input
                            type="text"
                            value={formData.address || ''}
                            onChange={(e) => setFormData({...formData, address: e.target.value})}
                            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button 
                            type="button" 
                            onClick={() => setIsEditing(false)}
                            className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
                        >
                            <Save size={18} />
                            <span>Save Changes</span>
                        </button>
                    </div>
                </form>
            )}
        </div>
      </div>
    </div>
  );
};