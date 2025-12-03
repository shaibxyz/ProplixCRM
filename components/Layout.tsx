
import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { View, UserProfile } from '../types';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileTopHeader } from './MobileTopHeader';
import { BottomSheet } from './BottomSheet';
import { PlusIcon, ChartBarIcon, BellIcon, CogIcon } from './icons';

interface LayoutProps {
  children: React.ReactNode;
  activeView: View;
  onViewChange: (view: View) => void;
  onSearchChange: (term: string) => void;
  onAddLead: () => void;
  actionCounts: { overdue: number; dueToday: number; upcoming: number; };
  currentUser?: UserProfile;
  onLogout: () => void;
}

// Reusable item for the "More" BottomSheet list
const SheetActionItem: React.FC<{ icon: React.ElementType, label: string, onClick: () => void }> = ({ icon: Icon, label, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center p-3 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md text-left">
    <Icon className="h-5 w-5 mr-3 text-gray-500 dark:text-gray-400" />
    <span className="text-sm font-medium">{label}</span>
  </button>
);


export const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange, onSearchChange, onAddLead, actionCounts, currentUser, onLogout }) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  
  const moreMenuItems = [
    { view: View.Reports, icon: ChartBarIcon, name: 'Reports' },
    { view: View.Notifications, icon: BellIcon, name: 'Notifications' },
    { view: View.Settings, icon: CogIcon, name: 'Settings' },
  ];

  const handleMoreMenuClick = (view: View) => {
      onViewChange(view);
      setIsMoreMenuOpen(false);
  };
  
  if (isMobile) {
    return (
        <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
            <MobileTopHeader 
                activeView={activeView} 
                onSearchChange={onSearchChange} 
                currentUser={currentUser}
                onViewChange={onViewChange}
                onLogout={onLogout}
            />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 pb-20">
                <div className="container mx-auto px-4 py-8">
                    {children}
                </div>
            </main>
            
            <button
                onClick={onAddLead}
                className="fixed bottom-20 right-4 bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 z-40 transition-transform transform hover:scale-110"
                aria-label="Add Lead"
            >
                <PlusIcon className="h-6 w-6" />
            </button>
            <MobileBottomNav
                activeView={activeView}
                onViewChange={onViewChange}
                onMoreClick={() => setIsMoreMenuOpen(true)}
                actionsBadge={actionCounts.overdue + actionCounts.dueToday}
            />
            <BottomSheet isOpen={isMoreMenuOpen} onClose={() => setIsMoreMenuOpen(false)} title="Menu">
                <div className="flex flex-col space-y-1">
                    {moreMenuItems.map(item => (
                        <SheetActionItem key={item.name} icon={item.icon} label={item.name} onClick={() => handleMoreMenuClick(item.view)} />
                    ))}
                </div>
            </BottomSheet>
        </div>
    )
  }
  
  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar activeView={activeView} onViewChange={onViewChange} actionCounts={actionCounts} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
            onSearchChange={onSearchChange} 
            onAddLead={onAddLead} 
            onViewChange={onViewChange} 
            currentUser={currentUser} 
            onLogout={onLogout}
        />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
          <div className="container mx-auto px-6 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
