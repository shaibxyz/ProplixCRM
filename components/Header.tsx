
import React, { useState } from 'react';
import { SearchIcon, UserCircleIcon, ChevronDownIcon, PlusIcon, UploadIcon } from './icons';
import { View, UserProfile } from '../types';

interface HeaderProps {
    onSearchChange: (term: string) => void;
    onAddLead: () => void;
    onViewChange: (view: View) => void;
    onImport?: () => void;
    currentUser?: UserProfile;
    onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSearchChange, onAddLead, onViewChange, onImport, currentUser, onLogout }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const handleSettingsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onViewChange(View.Settings);
    setIsProfileOpen(false);
  };

  const handleLogoutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsProfileOpen(false);
    onLogout();
  };

  return (
    <header className="hidden md:flex items-center justify-between h-16 px-6 bg-white dark:bg-gray-800 border-b dark:border-gray-700">
      <div className="flex items-center">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <SearchIcon />
          </span>
          <input
            type="text"
            className="w-full py-2 pl-10 pr-4 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 border border-transparent rounded-md focus:outline-none focus:bg-white dark:focus:bg-gray-600 focus:border-indigo-500"
            placeholder="Search by name, phone, email..."
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {onImport && (
            <button 
              onClick={onImport}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none"
            >
              <UploadIcon />
              <span className="ml-2">Import</span>
            </button>
        )}
        <button 
          onClick={onAddLead}
          className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <PlusIcon />
          <span className="ml-2">Add Lead</span>
        </button>
        <div className="relative ml-2">
          <button 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center p-2 text-sm text-gray-700 dark:text-gray-200 rounded-full focus:outline-none"
          >
            {currentUser?.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt="Profile" className="h-6 w-6 rounded-full object-cover" />
            ) : (
                <UserCircleIcon />
            )}
            <span className="hidden ml-2 md:inline">{currentUser?.name || 'User'}</span>
            <ChevronDownIcon />
          </button>
           {isProfileOpen && (
              <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)}></div>
                  <div className="absolute right-0 w-48 mt-2 py-2 bg-white dark:bg-gray-700 rounded-md shadow-xl z-20 border dark:border-gray-600">
                      <div className="px-4 py-2 border-b dark:border-gray-600 mb-1">
                           <p className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">{currentUser?.email}</p>
                      </div>
                      <a href="#" onClick={handleSettingsClick} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500">Settings</a>
                      <a href="#" onClick={handleLogoutClick} className="block px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500">Logout</a>
                  </div>
              </>
            )}
        </div>
      </div>
    </header>
  );
};
