

import React, { useState } from 'react';
import { ExternalLinkIcon, PlugIcon, CheckIcon } from './icons';

interface GenericIntegrationViewProps {
  integration: {
    name: string;
    description: string;
    // FIX: Changed icon prop type to React.ElementType to allow rendering as a component.
    icon: React.ElementType;
  };
  onBack: () => void;
  onUpdate: (config: any) => void;
  initialConfig: any;
}

export const GenericIntegrationView: React.FC<GenericIntegrationViewProps> = ({ integration, onBack, onUpdate, initialConfig }) => {
  const [isLoading, setIsLoading] = useState(false);
  const isConnected = initialConfig?.status === 'connected';

  const handleConnect = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      const newConfig = { ...initialConfig, status: 'connected' as const };
      // This is a bit of a hack for the mock data, but it simulates real data being added.
      if ('developerToken' in newConfig) {
          (newConfig as any).developerToken = 'mock-dev-token';
          (newConfig as any).customerId = 'mock-customer-id';
      }
      onUpdate(newConfig);
      setIsLoading(false);
    }, 1000);
  };
  
  const handleDisconnect = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
       const newConfig = { ...initialConfig, status: 'disconnected' as const };
        if ('developerToken' in newConfig) {
            (newConfig as any).developerToken = '';
            (newConfig as any).customerId = '';
        }
      onUpdate(newConfig);
      setIsLoading(false);
    }, 1000);
  };


  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border dark:border-gray-700">
        <button onClick={onBack} className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline mb-4">&larr; Back to all integrations</button>
        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{integration.name} Integration</h3>
        
        <div className="mt-6 border dark:border-gray-700 rounded-lg p-8 flex flex-col items-center text-center">
            
            <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-tr from-gray-100 to-blue-100 dark:from-gray-900/30 dark:to-blue-900/30 rounded-full blur-xl w-48 h-24"></div>
                <div className="relative">
                    {React.createElement(integration.icon, { className: 'h-16 w-16' })}
                </div>
            </div>

            <p className="mt-8 max-w-md text-gray-600 dark:text-gray-300">
                {integration.description}
            </p>
            <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
                Follow the steps to connect your {integration.name} account to Proplix.
            </p>
            
            {isConnected ? (
                <div className="flex flex-col items-center space-y-4 mt-8">
                    <div className="flex items-center justify-center px-6 py-3 bg-green-600 text-white font-semibold rounded-md">
                        <CheckIcon className="h-5 w-5 mr-2" />
                        Connected to {integration.name}
                    </div>
                    <button 
                        onClick={handleDisconnect}
                        disabled={isLoading}
                        className="text-sm font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-50 disabled:cursor-wait"
                    >
                        {isLoading ? 'Disconnecting...' : 'Disconnect'}
                    </button>
                </div>
            ) : (
                <button 
                    onClick={handleConnect}
                    disabled={isLoading}
                    className="mt-8 flex items-center justify-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-wait"
                >
                    {isLoading ? (
                         <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                         </svg>
                    ) : <PlugIcon className="h-5 w-5 mr-2" />}
                    {isLoading ? 'Connecting...' : `Connect to ${integration.name}`}
                </button>
            )}
        </div>

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Check out our help guide for more details on <a href="#" className="text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center">connecting to {integration.name} <ExternalLinkIcon className="h-4 w-4 ml-1"/></a>
        </p>
    </div>
  );
};