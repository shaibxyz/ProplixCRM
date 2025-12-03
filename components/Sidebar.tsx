import React from 'react';
import { HomeIcon, UsersIcon, CalendarIcon, ChartBarIcon, CogIcon, BellIcon, QuestionMarkCircleIcon, BriefcaseIcon } from './icons';
import { View } from '../types';

interface SidebarProps {
    activeView: View;
    onViewChange: (view: View) => void;
    actionCounts: { overdue: number; dueToday: number; };
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange, actionCounts }) => {
  const navItems = [
    { view: View.Dashboard, icon: <HomeIcon />, name: 'Dashboard' },
    { view: View.Leads, icon: <UsersIcon />, name: 'Leads' },
    { view: View.Projects, icon: <BriefcaseIcon />, name: 'Projects' },
    { view: View.Actions, icon: <CalendarIcon />, name: 'Actions' },
    { view: View.Reports, icon: <ChartBarIcon />, name: 'Reports' },
    { view: View.Notifications, icon: <BellIcon />, name: 'Notifications' },
    { view: View.Settings, icon: <CogIcon />, name: 'Settings' },
  ];

  return (
    <div className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r dark:border-gray-700">
      <div className="flex items-center justify-center h-16 border-b dark:border-gray-700">
        <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">Proplix CRM</h1>
      </div>
      <div className="flex flex-col flex-grow p-4">
        <nav className="flex-grow">
          {navItems.map((item) => {
            const isActionsView = item.view === View.Actions;
            const totalActions = actionCounts.overdue + actionCounts.dueToday;
            return (
              <button
                key={item.name}
                onClick={() => onViewChange(item.view)}
                className={`w-full flex items-center px-4 py-2 mt-2 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-left ${activeView === item.view ? 'bg-gray-200 dark:bg-gray-700 font-semibold' : ''}`}
                aria-current={activeView === item.view ? 'page' : undefined}
              >
                {item.icon}
                <span className="ml-3">{item.name}</span>
                {isActionsView && totalActions > 0 && (
                    <span className={`ml-auto inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 rounded-full ${actionCounts.overdue > 0 ? 'bg-red-600' : 'bg-orange-500'}`}>
                        {totalActions}
                    </span>
                )}
              </button>
            )
          })}
        </nav>
        <div className="mt-auto">
            <a href="mailto:support@proplix.example.com" className="flex items-center px-4 py-2 mt-2 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700">
                <QuestionMarkCircleIcon />
                <span className="ml-3">Help & Support</span>
            </a>
        </div>
      </div>
    </div>
  );
};