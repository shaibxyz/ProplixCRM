import React from 'react';
import { ChartBarIcon } from './icons';

export const Reports: React.FC = () => {
    return (
        <div>
            <h3 className="text-3xl font-medium text-gray-700 dark:text-gray-200">Reports</h3>
            <div className="mt-8 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md flex flex-col items-center justify-center text-center">
                <ChartBarIcon className="w-16 h-16 text-indigo-300 mb-4" />
                <h4 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Analytics & Reports</h4>
                <p className="text-gray-500 dark:text-gray-400 mt-2">This section will contain detailed reports, charts, and analytics on lead conversion, agent performance, and more.</p>
            </div>
        </div>
    );
};