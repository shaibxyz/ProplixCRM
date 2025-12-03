

import React from 'react';
import { Lead, ActivityType, DefaultSendingChannel } from '../types';
import { LeadList } from './LeadList';
import { UsersIcon, ClockIcon, FireIcon, CheckCircleIcon } from './icons';

interface DashboardProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onLogAction: (targetId: string, action: string) => Promise<void>;
  onAddInstantActivity: (leadId: string, activityType: ActivityType, details: string) => void;
  defaultSendingChannel: DefaultSendingChannel;
}

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string; color: string }> = ({ icon, title, value, color }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex items-center">
        <div className={`p-3 rounded-full ${color}`}>
            {icon}
        </div>
        <div className="ml-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
        </div>
    </div>
);


export const Dashboard: React.FC<DashboardProps> = ({ leads, onSelectLead, onLogAction, onAddInstantActivity, defaultSendingChannel }) => {
  return (
    <div>
      <h3 className="text-3xl font-medium text-gray-700 dark:text-gray-200">Dashboard</h3>
      
      <div className="grid grid-cols-1 gap-6 mt-6 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={<UsersIcon className="text-blue-500"/>} title="New Leads Today" value="25" color="bg-blue-100 dark:bg-blue-900/50"/>
            <StatCard icon={<ClockIcon className="text-yellow-500"/>} title="Follow-ups Due" value="12" color="bg-yellow-100 dark:bg-yellow-900/50"/>
            <StatCard icon={<FireIcon className="text-red-500"/>} title="Hot Leads" value="8" color="bg-red-100 dark:bg-red-900/50"/>
            <StatCard icon={<CheckCircleIcon className="text-green-500"/>} title="Converted" value="5" color="bg-green-100 dark:bg-green-900/50"/>
      </div>
      
      <div className="mt-8">
        <LeadList leads={leads} onSelectLead={onSelectLead} onLogAction={onLogAction} onAddInstantActivity={onAddInstantActivity} defaultSendingChannel={defaultSendingChannel}/>
      </div>
    </div>
  );
};