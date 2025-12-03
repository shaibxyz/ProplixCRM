import React, { useState, useMemo } from 'react';
import { Lead } from '../types';
import { CheckIcon, XIcon } from './icons';

interface FollowUpSchedulerProps {
  lead: Lead;
  onSave: (isoDateTime: string) => void;
  onClear: () => void;
  onClose: () => void;
}

// Helper to format date to YYYY-MM-DDTHH:mm format required by datetime-local input
const toDateTimeLocal = (isoString?: string): string => {
  const date = isoString ? new Date(isoString) : new Date();
  if (!isoString) {
      // Default to next day at 9:30 AM if no date is set
      date.setDate(date.getDate() + 1);
      date.setHours(9, 30, 0, 0);
  }
  // Adjust for timezone offset
  const tzoffset = (new Date()).getTimezoneOffset() * 60000;
  const localISOTime = (new Date(date.getTime() - tzoffset)).toISOString().slice(0, -1);
  return localISOTime.substring(0, 16); // YYYY-MM-DDTHH:mm
};

export const FollowUpScheduler: React.FC<FollowUpSchedulerProps> = ({ lead, onSave, onClear, onClose }) => {
  const [dateTime, setDateTime] = useState<string>(toDateTimeLocal(lead.followUpAt));
  
  const isSaveDisabled = useMemo(() => {
      if (!dateTime) return true;
      const selectedDate = new Date(dateTime);
      const currentDate = new Date();
      // Disable save if date is in the past, or if it's the same as the existing follow-up
      if (selectedDate < currentDate) return true;
      if (lead.followUpAt && selectedDate.toISOString() === new Date(lead.followUpAt).toISOString()) return true;
      return false;
  }, [dateTime, lead.followUpAt]);

  const handleSave = () => {
    if (dateTime) {
      const isoString = new Date(dateTime).toISOString();
      onSave(isoString);
    }
  };

  return (
    <div className="p-2">
      <p className="text-sm text-gray-600 mb-2">
        Select a date and time for your next follow-up with {lead.name}.
      </p>
      
      <input
        type="datetime-local"
        value={dateTime}
        onChange={(e) => setDateTime(e.target.value)}
        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        min={toDateTimeLocal()} // Prevent selecting past dates
      />
      
      <div className="flex justify-end items-center space-x-3 mt-4">
        {lead.followUpAt && (
          <button
            onClick={onClear}
            className="px-4 py-2 bg-white text-sm font-medium text-red-600 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center"
          >
            <XIcon className="mr-1.5 h-4 w-4" /> Clear Follow-up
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