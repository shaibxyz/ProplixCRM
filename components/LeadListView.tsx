import React, { useState } from 'react';
import { Lead, ActivityType, User, DefaultSendingChannel } from '../types';
import { LeadList } from './LeadList';
import { DownloadIcon, UploadIcon } from './icons';

interface LeadListViewProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onLogAction: (targetId: string, action: string) => Promise<void>;
  onAddInstantActivity: (leadId: string, activityType: ActivityType, details: string) => void;
  onExport: (format: 'csv' | 'excel' | 'pdf') => void;
  onImport: () => void;
  onBulkAssign: (leadIds: string[], userId: string) => void;
  onDelete: (leadIds: string[]) => void;
  users: User[];
  defaultSendingChannel: DefaultSendingChannel;
}

export const LeadListView: React.FC<LeadListViewProps> = ({ leads, onSelectLead, onLogAction, onAddInstantActivity, onExport, onImport, onBulkAssign, onDelete, users, defaultSendingChannel }) => {
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-3xl font-medium text-gray-700 dark:text-gray-200">Leads ({leads.length})</h3>
        <div className="flex items-center space-x-2">
           <button 
              onClick={onImport}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none"
            >
              <UploadIcon />
              <span className="ml-2">Import</span>
            </button>
            <div className="relative">
              <button 
                onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none"
              >
                <DownloadIcon />
                <span className="ml-2">Export</span>
              </button>
              {isExportMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg z-20 border dark:border-gray-600">
                    <a href="#" onClick={(e) => { e.preventDefault(); onExport('csv'); setIsExportMenuOpen(false); }} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">Export as CSV</a>
                    <a href="#" onClick={(e) => { e.preventDefault(); onExport('excel'); setIsExportMenuOpen(false); }} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">Export as Excel</a>
                    <a href="#" onClick={(e) => { e.preventDefault(); onExport('pdf'); setIsExportMenuOpen(false); }} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">Export as PDF</a>
                </div>
              )}
            </div>
        </div>
      </div>
      <div className="mt-2">
        <LeadList 
            leads={leads} 
            onSelectLead={onSelectLead} 
            onLogAction={onLogAction} 
            onAddInstantActivity={onAddInstantActivity} 
            onBulkAssign={onBulkAssign}
            onDelete={onDelete}
            users={users}
            defaultSendingChannel={defaultSendingChannel}
        />
      </div>
    </div>
  );
};