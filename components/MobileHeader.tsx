import React from 'react';
import { SearchIcon } from './icons';
import { View } from '../types';

interface MobileHeaderProps {
  activeView: View;
  onSearchChange: (term: string) => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({ activeView, onSearchChange }) => {
  return (
    <header className="md:hidden sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b dark:border-gray-700 z-30 p-4">
      <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-3">{activeView}</h1>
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