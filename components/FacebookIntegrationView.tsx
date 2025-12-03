import React, { useState, useEffect } from 'react';
import { FacebookIcon, ExternalLinkIcon, SparklesIcon, CheckIcon, UsersIcon } from './icons';
import { MetaSettings } from '../types';

interface FacebookIntegrationViewProps {
  onBack: () => void;
  onUpdate: (config: MetaSettings) => void;
  initialConfig: MetaSettings;
}

type ConnectionStep = 'idle' | 'authenticating' | 'select_page' | 'subscribing' | 'connected' | 'disconnecting';
type MockPage = { id: string; name: string; };

// Mock API call to fetch user's Facebook pages
const fetchFacebookPages = async (): Promise<MockPage[]> => {
    console.log("Mock API: Fetching Facebook pages...");
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([
                { id: 'page_123', name: 'Dream Homes Realty' },
                { id: 'page_456', name: 'Luxury Properties India' },
                { id: 'page_789', name: 'Commercial Spaces Inc.' },
            ]);
        }, 1500);
    });
};

export const FacebookIntegrationView: React.FC<FacebookIntegrationViewProps> = ({ onBack, onUpdate, initialConfig }) => {
  const isConnected = initialConfig.status === 'connected';
  const [step, setStep] = useState<ConnectionStep>(isConnected ? 'connected' : 'idle');
  const [pages, setPages] = useState<MockPage[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);

  useEffect(() => {
    // Sync local step with the isConnected prop from parent
    if (isConnected && step !== 'connected' && step !== 'disconnecting') {
      setStep('connected');
    } else if (!isConnected && step === 'connected') {
      setStep('idle');
    }
  }, [isConnected, step]);

  const handleLogin = () => {
    setStep('authenticating');
    // In a real app, this would be a redirect: window.location.href = '/api/auth/facebook';
    setTimeout(async () => {
      const fetchedPages = await fetchFacebookPages();
      setPages(fetchedPages);
      setSelectedPageId(fetchedPages[0]?.id || null);
      setStep('select_page');
    }, 1500);
  };
  
  const handleSubscribe = () => {
    if (!selectedPageId) return;
    setStep('subscribing');
    const selectedPage = pages.find(p => p.id === selectedPageId);
    if (selectedPage) {
        // In a real app, this calls: POST /api/integrations/facebook/subscribe with pageId
        setTimeout(() => {
            onUpdate({
              ...initialConfig,
              status: 'connected',
              pageId: selectedPage.id,
              pageName: selectedPage.name
            });
        }, 2000);
    }
  };

  const handleDisconnect = () => {
    setStep('disconnecting');
    setTimeout(() => {
        onUpdate({
          ...initialConfig,
          status: 'disconnected',
          pageId: '',
          pageName: '',
          appId: '',
          appSecret: ''
        });
    }, 1500);
  };
  
  const renderSpinner = (text: string, subtext?: string) => (
      <>
        <svg className="animate-spin h-12 w-12 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 font-semibold text-gray-700 dark:text-gray-200">{text}</p>
        {subtext && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtext}</p>}
      </>
  );

  const renderContent = () => {
    switch (step) {
      case 'authenticating':
        return renderSpinner('Authenticating with Facebook...', 'Please complete the login in the popup.');
      
      case 'select_page':
        return (
            <div className="w-full max-w-md text-left">
                <div className="flex items-center mb-4">
                    <UsersIcon className="h-6 w-6 text-indigo-500 mr-3" />
                    <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100">Select a Facebook Page</h4>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Choose the page you want to sync leads from.</p>
                <div className="space-y-3 max-h-60 overflow-y-auto border-t border-b dark:border-gray-700 py-2">
                    {pages.map(page => (
                        <label key={page.id} className={`flex items-center p-3 border rounded-md cursor-pointer transition-all ${selectedPageId === page.id ? 'bg-indigo-50 border-indigo-400 dark:bg-indigo-900/50 dark:border-indigo-600' : 'dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>
                            <input
                                type="radio"
                                name="facebook-page"
                                value={page.id}
                                checked={selectedPageId === page.id}
                                onChange={() => setSelectedPageId(page.id)}
                                className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                            />
                            <span className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-300">{page.name}</span>
                        </label>
                    ))}
                </div>
                 <button 
                    onClick={handleSubscribe}
                    disabled={!selectedPageId}
                    className="mt-6 w-full flex items-center justify-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                    <SparklesIcon className="h-5 w-5 mr-2" />
                    Subscribe & Sync Leads
                </button>
            </div>
        );
        
      case 'subscribing':
        return renderSpinner('Subscribing to Page...', 'This may take a moment.');
        
      case 'disconnecting':
        return renderSpinner('Disconnecting...', 'Removing integration and webhook.');

      case 'connected':
        return (
            <div className="flex flex-col items-center space-y-4">
                <div className="flex items-center justify-center px-6 py-3 bg-green-600 text-white font-semibold rounded-md">
                    <CheckIcon className="h-5 w-5 mr-2" />
                    Connected to Facebook
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                    Syncing leads from page: <span className="font-bold">{initialConfig.pageName}</span>
                </p>
                <button onClick={handleDisconnect} className="text-sm font-medium text-red-600 dark:text-red-400 hover:underline">
                    Disconnect
                </button>
            </div>
        );

      default: // 'idle'
        return (
          <>
            <p className="mt-8 max-w-md text-gray-600 dark:text-gray-300">
                Automatically receive new leads from your Facebook & Instagram Lead Ads directly in your Proplix account.
            </p>
            <button 
                onClick={handleLogin}
                className="mt-8 flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition-colors"
            >
                <FacebookIcon className="h-5 w-5 mr-2" />
                Login with Facebook
            </button>
          </>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border dark:border-gray-700">
        <button onClick={onBack} className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline mb-4">&larr; Back to all integrations</button>
        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Facebook Integration</h3>
        
        <div className="mt-6 border dark:border-gray-700 rounded-lg p-8 flex flex-col items-center text-center min-h-[300px] justify-center">
            
            <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-full blur-xl w-48 h-24"></div>
                <div className="relative">
                    <FacebookIcon className="h-16 w-16 text-blue-600" />
                </div>
            </div>

            {renderContent()}

        </div>

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Check our help guide on <a href="#" className="text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center">how to set up Facebook Lead Ads <ExternalLinkIcon className="h-4 w-4 ml-1"/></a>
        </p>
    </div>
  );
};