
import React from 'react';
import { UsersIcon, CalendarIcon, HomeIcon, DotsVerticalIcon, BriefcaseIcon } from './icons';
import { View } from '../types';

const navItems: { label: string; icon: React.ElementType; view?: View }[] = [
    { label: 'Home', icon: HomeIcon, view: View.Dashboard },
    { label: 'Leads', icon: UsersIcon, view: View.Leads },
    { label: 'Projects', icon: BriefcaseIcon, view: View.Projects },
    { label: 'Actions', icon: CalendarIcon, view: View.Actions },
    { label: 'More', icon: DotsVerticalIcon },
];

interface MobileBottomNavProps {
  activeView: View;
  onViewChange: (view: View) => void;
  onMoreClick: () => void;
  actionsBadge?: number;
}

const NavButton: React.FC<{
    item: typeof navItems[0];
    badgeCount?: number;
    isActive: boolean;
    onClick: () => void;
}> = ({ item, badgeCount, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`relative flex-1 flex flex-col items-center justify-center pt-2 pb-1 text-xs font-medium transition-colors duration-200 ease-in-out ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
        aria-label={item.label}
        aria-current={isActive ? 'page' : undefined}
    >
        {React.createElement(item.icon, { className: `h-6 w-6 mb-1` })}
        <span>{item.label}</span>
        {badgeCount && badgeCount > 0 ? (
            <span className="absolute top-1 right-1/2 transform translate-x-4 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">
                {badgeCount > 99 ? '99+' : badgeCount}
            </span>
        ) : null}
    </button>
);


export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  onViewChange,
  onMoreClick,
  actionsBadge,
}) => {
    
    const handleClick = (item: typeof navItems[0]) => {
        if (item.view) {
            onViewChange(item.view);
        } else {
            // This is the 'More' button
            onMoreClick();
        }
    };

  return (
    <>
      <footer
        role="navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-[0_-2px_10px_-3px_rgba(0,0,0,0.08)] md:hidden"
      >
          <div className="flex justify-around items-center h-16 pb-safe">
              {navItems.map((item) => (
                  <NavButton
                      key={item.label}
                      item={item}
                      badgeCount={item.view === View.Actions ? actionsBadge : undefined}
                      isActive={!!item.view && activeView === item.view}
                      onClick={() => handleClick(item)}
                  />
              ))}
          </div>
      </footer>
       <style>{`
        .pb-safe {
          padding-bottom: env(safe-area-inset-bottom);
        }
      `}</style>
    </>
  );
};
