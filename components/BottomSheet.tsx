

import React from 'react';
import { XIcon } from './icons';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black z-[60] transition-opacity duration-300 ease-in-out ${isOpen ? 'bg-opacity-50' : 'bg-opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Sheet */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 rounded-t-2xl shadow-2xl p-4 z-[70] transition-transform duration-300 ease-in-out ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
        
      >
        <div onClick={(e) => e.stopPropagation()} className="relative">
            <div className="flex justify-between items-center pb-2 border-b dark:border-gray-700 mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{title}</h3>
              <button onClick={onClose} className="-mr-2 p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700">
                <XIcon className="h-5 w-5"/>
              </button>
            </div>
            <div className="pb-4">{children}</div>
        </div>
      </div>
      {/* FIX: Removed invalid `jsx` prop from style tag and used a template literal for CSS. */}
       <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .fixed.bottom-0 {
            animation: slide-up 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
};