import React from 'react';
import { BellIcon } from './icons';

export const Notifications: React.FC = () => {
    return (
        <div>
            <h3 className="text-3xl font-medium text-gray-700 dark:text-gray-200">Notifications</h3>
            <div className="mt-8 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md flex flex-col items-center justify-center text-center">
                <BellIcon className="w-16 h-16 text-indigo-300 mb-4" />
                <h4 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Notification Center</h4>
                <p className="text-gray-500 dark:text-gray-400 mt-2">This section will show important updates, reminders, and alerts when implemented.</p>
            </div>
        </div>
    );
};