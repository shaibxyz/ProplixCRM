

import React, { useState } from 'react';
import { Lead, LeadStatus, LeadTemperature, ActivityType, DefaultSendingChannel } from '../types';
import { PhoneIcon, WhatsAppIcon, PlusIcon, DotsVerticalIcon, PencilIcon, CalendarIcon } from './icons';
import { BottomSheet } from './BottomSheet';
import { ActionScheduler } from './ActionScheduler';

// Reusable button component for the main action bar
// FIX: Changed icon prop type to React.ElementType to allow rendering as a component.
const MobileActionButton: React.FC<{ icon: React.ElementType, label: string, onClick: () => void, isPrimary?: boolean, isHighlighted?: boolean }> = ({ icon: Icon, label, onClick, isPrimary = false, isHighlighted = false }) => (
  <button onClick={onClick} className="flex flex-col items-center justify-center space-y-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg p-2 w-20 flex-shrink-0">
    <div className={`p-3 rounded-full ${isPrimary ? 'bg-indigo-600 text-white' : isHighlighted ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400' : 'bg-gray-100 dark:bg-gray-700'}`}>
      <Icon className="h-6 w-6" />
    </div>
    <span className="text-xs font-medium">{label}</span>
  </button>
);

// Reusable item for the BottomSheet list
// FIX: Changed icon prop type to React.ElementType to allow rendering as a component.
const SheetActionItem: React.FC<{ icon: React.ElementType, label: string, onClick: () => void }> = ({ icon: Icon, label, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center p-3 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md text-left">
    <Icon className="h-5 w-5 mr-3 text-gray-500 dark:text-gray-400" />
    <span className="text-sm font-medium">{label}</span>
  </button>
);


interface MobileLeadActionsProps {
  lead: Lead;
  onCall: () => void;
  onWhatsApp: () => void;
  onAddActivity: () => void;
  onEdit: () => void;
  onUpdateLead: (leadId: string, updatedData: Partial<Lead>) => void;
  onScheduleAction: (leadId: string, actionData: { followUpAt: string | null; actionType?: ActivityType; notes?: string }) => void;
  defaultSendingChannel: DefaultSendingChannel;
}

export const MobileLeadActions: React.FC<MobileLeadActionsProps> = ({ lead, onCall, onWhatsApp, onAddActivity, onEdit, onUpdateLead, onScheduleAction, defaultSendingChannel }) => {
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);

  const handleStatusChange = (newStatus: LeadStatus) => {
      onUpdateLead(lead.id, { status: newStatus });
      setIsMoreSheetOpen(false);
  }
  
  const handleTemperatureChange = (newTemp: LeadTemperature) => {
      onUpdateLead(lead.id, { temperature: newTemp });
      setIsMoreSheetOpen(false);
  }

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-2 z-[60] pb-safe dark:bg-gray-800 dark:border-gray-700">
        <div className="flex justify-around items-center">
            <MobileActionButton icon={PhoneIcon} label="Call" onClick={onCall} />
            <MobileActionButton icon={WhatsAppIcon} label="WhatsApp" onClick={onWhatsApp} isHighlighted={defaultSendingChannel === 'whatsapp'} />
            <MobileActionButton icon={CalendarIcon} label="Schedule" onClick={() => setIsActionSheetOpen(true)} isPrimary />
            <MobileActionButton icon={PlusIcon} label="Activity" onClick={onAddActivity} />
            <MobileActionButton icon={DotsVerticalIcon} label="More" onClick={() => setIsMoreSheetOpen(true)} />
        </div>
      </div>

      <BottomSheet isOpen={isMoreSheetOpen} onClose={() => setIsMoreSheetOpen(false)} title="More Actions">
        <div className="flex flex-col space-y-1">
            <SheetActionItem icon={PencilIcon} label="Edit Lead Details" onClick={() => { onEdit(); setIsMoreSheetOpen(false); }} />
            
            <div className="p-3 border-t dark:border-gray-700 mt-1">
                <label htmlFor="mobile-status-select" className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Change Status</label>
                <select 
                    id="mobile-status-select"
                    value={lead.status}
                    onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
                    className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                >
                   {Object.values(LeadStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            <div className="p-3 border-t dark:border-gray-700">
                <label htmlFor="mobile-temp-select" className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Change Temperature</label>
                <select 
                    id="mobile-temp-select"
                    value={lead.temperature}
                    onChange={(e) => handleTemperatureChange(e.target.value as LeadTemperature)}
                    className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                >
                   {Object.values(LeadTemperature).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
            </div>
        </div>
      </BottomSheet>
      
      <BottomSheet isOpen={isActionSheetOpen} onClose={() => setIsActionSheetOpen(false)} title="Schedule Action">
        <ActionScheduler 
            lead={lead}
            onSave={(data) => { onScheduleAction(lead.id, data); setIsActionSheetOpen(false); }}
            onClear={() => { onScheduleAction(lead.id, { followUpAt: null }); setIsActionSheetOpen(false); }}
            onClose={() => setIsActionSheetOpen(false)}
        />
      </BottomSheet>

      {/* FIX: Removed invalid `jsx` prop from style tag and used a template literal for CSS. */}
       <style>{`
        .pb-safe {
          padding-bottom: calc(0.5rem + env(safe-area-inset-bottom));
        }
      `}</style>
    </>
  );
};
