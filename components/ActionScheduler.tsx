import React, { useState, useMemo } from 'react';
import { Lead, ActivityType } from '../types';
import { CheckIcon, XIcon, CallIcon, WhatsAppIcon, MailIcon, MeetingIcon } from './icons';

interface ActionSchedulerProps {
  lead: Lead;
  onSave: (data: { followUpAt: string; actionType: ActivityType; notes: string }) => void;
  onClear: () => void;
  onClose: () => void;
}

const actionTypes: { type: ActivityType; label: string; icon: React.ReactNode }[] = [
    { type: ActivityType.Call, label: 'Call', icon: <CallIcon /> },
    { type: ActivityType.WhatsApp, label: 'WhatsApp', icon: <WhatsAppIcon /> },
    { type: ActivityType.Meeting, label: 'Meeting', icon: <MeetingIcon /> },
    { type: ActivityType.Email, label: 'Email', icon: <MailIcon /> },
];

const toDateTimeLocal = (date: Date): string => {
  const tzoffset = date.getTimezoneOffset() * 60000;
  const localISOTime = new Date(date.getTime() - tzoffset).toISOString().slice(0, 16);
  return localISOTime;
};

const getDefaultDateTime = (isoString?: string): Date => {
  if (isoString) return new Date(isoString);
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 30, 0, 0);
  return date;
};

const ActionTypeButton: React.FC<{
    action: typeof actionTypes[0],
    isSelected: boolean,
    onClick: () => void
}> = ({ action, isSelected, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex flex-col items-center justify-center p-3 space-y-2 border-2 rounded-lg w-20 h-20 transition-all duration-200 ${isSelected ? 'border-indigo-500 bg-indigo-50 shadow-md' : 'border-gray-300 bg-white hover:border-indigo-400'}`}
    >
        <div className={`h-6 w-6 ${isSelected ? 'text-indigo-600' : 'text-gray-500'}`}>
            {action.icon}
        </div>
        <span className={`text-xs font-semibold ${isSelected ? 'text-indigo-700' : 'text-gray-600'}`}>{action.label}</span>
    </button>
);

export const ActionScheduler: React.FC<ActionSchedulerProps> = ({ lead, onSave, onClear, onClose }) => {
  const [selectedAction, setSelectedAction] = useState<ActivityType>(ActivityType.Call);
  const [dateTime, setDateTime] = useState<string>(toDateTimeLocal(getDefaultDateTime(lead.followUpAt)));
  const [notes, setNotes] = useState('');

  const isSaveDisabled = useMemo(() => {
    if (!dateTime) return true;
    const selectedDate = new Date(dateTime);
    return selectedDate < new Date();
  }, [dateTime]);
  
  const handleQuickDateSet = (days: number) => {
      const newDate = new Date();
      newDate.setDate(newDate.getDate() + days);
      setDateTime(toDateTimeLocal(newDate));
  };

  const handleSave = () => {
    if (dateTime) {
      const isoString = new Date(dateTime).toISOString();
      onSave({ followUpAt: isoString, actionType: selectedAction, notes });
    }
  };

  return (
    <div className="p-2 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Action Type</label>
        <div className="flex justify-around space-x-2">
            {actionTypes.map(action => (
                <ActionTypeButton key={action.type} action={action} isSelected={selectedAction === action.type} onClick={() => setSelectedAction(action.type)}/>
            ))}
        </div>
      </div>
      
      <div>
        <label htmlFor="action-datetime" className="block text-sm font-medium text-gray-700 mb-2">Date & Time</label>
        <input
            id="action-datetime"
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            min={toDateTimeLocal(new Date())}
        />
        <div className="flex space-x-2 mt-2">
            <button onClick={() => handleQuickDateSet(1)} className="px-2 py-1 text-xs text-gray-600 bg-gray-100 border border-gray-200 rounded-md hover:bg-gray-200">Tomorrow</button>
            <button onClick={() => handleQuickDateSet(2)} className="px-2 py-1 text-xs text-gray-600 bg-gray-100 border border-gray-200 rounded-md hover:bg-gray-200">+2 Days</button>
            <button onClick={() => handleQuickDateSet(7)} className="px-2 py-1 text-xs text-gray-600 bg-gray-100 border border-gray-200 rounded-md hover:bg-gray-200">+1 Week</button>
        </div>
      </div>

      <div>
        <label htmlFor="action-notes" className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
        <textarea
            id="action-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder={`e.g., Discuss final pricing for ${lead.propertyInterest}`}
        />
      </div>
      
      <div className="flex justify-end items-center space-x-3 pt-2">
        {lead.followUpAt && (
          <button
            onClick={onClear}
            className="px-4 py-2 bg-white text-sm font-medium text-red-600 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center"
          >
            <XIcon className="mr-1.5 h-4 w-4" /> Clear Action
          </button>
        )}
        <button
          onClick={handleSave}
          disabled={isSaveDisabled}
          className="px-4 py-2 bg-indigo-600 text-sm font-medium text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          <CheckIcon className="mr-1.5 h-4 w-4" /> Save
        </button>
      </div>
    </div>
  );
};
