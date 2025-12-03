
import React, { useState } from 'react';
import { SearchIcon, UserCircleIcon } from './icons';
import { View, UserProfile } from '../types';

interface MobileTopHeaderProps {
  activeView: View;
  onSearchChange: (term: string) => void;
  currentUser?: UserProfile;
  onViewChange: (view: View) => void;
  onLogout: () => void;
}

export const MobileTopHeader: React.FC<MobileTopHeaderProps> = ({ activeView, onSearchChange, currentUser, onViewChange, onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="md:hidden sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b dark:border-gray-700 z-30 p-4">
      <div className="flex justify-between items-center mb-3">
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">{activeView}</h1>
          <div className="relative">
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)} 
                className="flex items-center justify-center focus:outline-none"
              >
                   {currentUser?.avatarUrl ? (
                      <img src={currentUser.avatarUrl} alt="Profile" className="h-8 w-8 rounded-full object-cover border border-gray-200 dark:border-gray-600" />
                   ) : (
                      <UserCircleIcon className="h-8 w-8 text-gray-500" />
                   )}
              </button>
              {isMenuOpen && (
                  <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsMenuOpen(false)}
                      ></div>
                      <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-xl z-50 border border-gray-100 dark:border-gray-700 ring-1 ring-black ring-opacity-5 animate-fade-in">
                          <div className="py-1">
                              <div className="px-4 py-2 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                                   <p className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">{currentUser?.name}</p>
                                   <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{currentUser?.email}</p>
                              </div>
                              <button 
                                onClick={() => { onViewChange(View.Settings); setIsMenuOpen(false); }} 
                                className="block w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                Settings
                              </button>
                              <button 
                                onClick={() => { setIsMenuOpen(false); onLogout(); }} 
                                className="block w-full text-left px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 border-t dark:border-gray-700"
                              >
                                Logout
                              </button>
                          </div>
                      </div>
                  </>
              )}
          </div>
      </div>
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
          <SearchIcon className="text-gray-400"/>
        </span>
        <input
          type="search"
          className="w-full py-2 pl-10 pr-4 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 border border-transparent rounded-md focus:outline-none focus:bg-white dark:focus:bg-gray-600 focus:border-indigo-500"
          placeholder="Search leads..."
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
    </header>
  );
};
