import React, { useState, useEffect } from 'react';
import { ActivityType } from '../types';
import { XIcon, CallIcon, NoteIcon, MeetingIcon, WhatsAppIcon, LocationMarkerIcon, BriefcaseIcon, CalendarIcon } from './icons';

interface AddActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddActivity: (activityType: ActivityType, details: string, callDuration?: number, recordingUrl?: string, customDate?: string) => void;
}

export const AddActivityModal: React.FC<AddActivityModalProps> = ({ isOpen, onClose, onAddActivity }) => {
  const [activityType, setActivityType] = useState<ActivityType>(ActivityType.Note);
  const [details, setDetails] = useState('');
  const [callDuration, setCallDuration] = useState('');
  const [recordingUrl, setRecordingUrl] = useState('');
  const [activityDate, setActivityDate] = useState('');

  // Initialize date to current time when modal opens
  useEffect(() => {
    if (isOpen) {
        const now = new Date();
        // Adjust for timezone offset to show correct local time in input
        const tzoffset = now.getTimezoneOffset() * 60000; 
        const localISOTime = (new Date(now.getTime() - tzoffset)).toISOString().slice(0, 16);
        setActivityDate(localISOTime);
        setDetails('');
        setCallDuration('');
        setRecordingUrl('');
    }
  }, [isOpen]);

  if (!isOpen) return null;
  
  const handleActivityTypeChange = (type: ActivityType) => {
    setActivityType(type);
    if (type !== ActivityType.Call) {
        setCallDuration('');
        setRecordingUrl('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (details.trim()) {
      const duration = callDuration ? parseInt(callDuration, 10) : undefined;
      // Convert local date input back to ISO string
      const isoDate = activityDate ? new Date(activityDate).toISOString() : undefined;
      
      onAddActivity(activityType, details, duration, recordingUrl || undefined, isoDate);
      onClose();
    }
  };

  const activityOptions = [
      { type: ActivityType.Note, label: 'Note', icon: <NoteIcon/> },
      { type: ActivityType.Call, label: 'Call', icon: <CallIcon/> },
      { type: ActivityType.WhatsApp, label: 'WhatsApp', icon: <WhatsAppIcon/> },
      { type: ActivityType.Meeting, label: 'Meeting', icon: <MeetingIcon/> },
      { type: ActivityType.SiteVisit, label: 'Site Visit', icon: <LocationMarkerIcon/> },
      { type: ActivityType.OfficeVisit, label: 'Office Visit', icon: <BriefcaseIcon/> },
  ];

  const showDatePicker = activityType === ActivityType.SiteVisit || activityType === ActivityType.OfficeVisit || activityType === ActivityType.Meeting;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg m-4">
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-lg font-semibold dark:text-gray-100">Add New Activity</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Activity Type</label>
              <div className="grid grid-cols-3 gap-2">
                {activityOptions.map(option => (
                     <button
                        key={option.type}
                        type="button"
                        onClick={() => handleActivityTypeChange(option.type)}
                        className={`flex items-center justify-center px-3 py-2 text-sm font-medium border rounded-md ${activityType === option.type ? 'bg-indigo-50 dark:bg-indigo-900/50 border-indigo-500 text-indigo-600 dark:text-indigo-300' : 'hover:bg-gray-50 dark:hover:bg-gray-700 dark:border-gray-600'}`}
                    >
                       {React.cloneElement(option.icon, { className: 'mr-2 h-5 w-5' })}
                       {option.label}
                    </button>
                ))}
              </div>
            </div>

            {showDatePicker && (
                <div className="mb-4">
                    <label htmlFor="activityDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date & Time</label>
                    <input
                        type="datetime-local"
                        id="activityDate"
                        value={activityDate}
                        onChange={(e) => setActivityDate(e.target.value)}
                        className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    />
                </div>
            )}

            <div>
              <label htmlFor="details" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Details</label>
              <textarea
                id="details"
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                placeholder={`Log details for the ${activityType}...`}
              ></textarea>
            </div>

            {activityType === ActivityType.Call && (
              <>
                <div className="mt-4">
                  <label htmlFor="callDuration" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Call Duration (minutes)</label>
                  <input
                    type="number"
                    id="callDuration"
                    value={callDuration}
                    onChange={(e) => setCallDuration(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="e.g., 15"
                  />
                </div>
                <div className="mt-4">
                  <label htmlFor="recordingUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Call Recording URL (optional)</label>
                  <input
                    type="text"
                    id="recordingUrl"
                    value={recordingUrl}
                    onChange={(e) => setRecordingUrl(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="https://example.com/recording.mp3"
                  />
                </div>
              </>
            )}
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 dark:border-t dark:border-gray-700 px-6 py-3 flex justify-end space-x-3 rounded-b-lg">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-sm font-medium text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700"
            >
              Save Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};