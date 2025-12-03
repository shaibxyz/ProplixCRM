
import React, { useState, useEffect, useMemo } from 'react';
import { IntegrationSettings, MetaSettings, GoogleAdsSettings, LinkedInSettings, WordPressSettings, WhatsAppSettings, GoogleFormsSettings } from '../types';
import { FacebookIcon, GoogleIcon, PlugIcon, SparklesIcon, ChevronRightIcon, LinkedInIcon, WordPressIcon, GoogleFormsIcon, WhatsAppIcon, SearchIcon, UploadIcon, DownloadIcon } from './icons';
import { FacebookIntegrationView } from './FacebookIntegrationView';
import { GenericIntegrationView } from './GenericIntegrationView';

type IntegrationID = 'meta' | 'googleAds' | 'linkedIn' | 'wordPress' | 'whatsApp' | 'googleForms';

// FIX: Changed icon type to React.ElementType to be compatible with GenericIntegrationView
const integrationDetails: { [key in IntegrationID]: { name: string; description: string; icon: React.ElementType } } = {
    meta: { name: 'Facebook', description: 'Receive new leads from Facebook & Instagram Lead Ads in your account.', icon: FacebookIcon },
    linkedIn: { name: 'LinkedIn', description: 'Receive new leads from LinkedIn Lead Generation ads in your account.', icon: LinkedInIcon },
    whatsApp: { name: 'WhatsApp', description: 'Automatically create leads in your account from your WhatsApp conversations.', icon: WhatsAppIcon },
    wordPress: { name: 'WordPress Websites', description: 'Receive new leads from your WordPress website contact forms in your account.', icon: WordPressIcon },
    googleForms: { name: 'Google Forms', description: 'Receive new leads from Google Forms in your account.', icon: GoogleFormsIcon },
    googleAds: { name: 'Google Ads', description: 'Connect to track offline conversions and more.', icon: GoogleIcon },
};


interface IntegrationsViewProps {
  initialSettings: IntegrationSettings;
  onSave: (newSettings: IntegrationSettings) => void;
  onSaveSuccess: (message: string) => void;
  onImport: () => void;
  onExport: (format: 'csv' | 'excel' | 'pdf') => void;
}

// --- Main View Components ---

const IntegrationCard: React.FC<{ id: IntegrationID; status: 'connected' | 'disconnected'; details?: any; onClick: () => void }> = ({ id, status, details, onClick }) => {
    const info = integrationDetails[id];
    const isConnected = status === 'connected';
    const IconComponent = info.icon;

    return (
        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border dark:border-gray-700 flex flex-col">
            <div className="flex items-start">
                <IconComponent className="h-8 w-8" />
                <div className="ml-4">
                    <h5 className="font-bold text-md text-gray-800 dark:text-gray-100">{info.name}</h5>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{info.description}</p>
                </div>
            </div>
            <div className="mt-4 pt-4 border-t dark:border-gray-700/50 flex justify-between items-center">
                 <div className="flex flex-col">
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full w-fit ${isConnected ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                        {isConnected ? 'Connected' : 'Not Connected'}
                    </span>
                    {isConnected && details?.pageName && (
                        <span className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">Page: <span className="font-semibold">{details.pageName}</span></span>
                    )}
                 </div>
                <button onClick={onClick} className="flex items-center text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    {isConnected ? 'Configure' : 'Connect'} <ChevronRightIcon className="h-4 w-4 ml-1" />
                </button>
            </div>
        </div>
    );
};

export const IntegrationsView: React.FC<IntegrationsViewProps> = ({ initialSettings, onSave, onSaveSuccess, onImport, onExport }) => {
    const [localSettings, setLocalSettings] = useState(initialSettings);
    const [isDirty, setIsDirty] = useState(false);
    const [activeTab, setActiveTab] = useState<'sources' | 'import'>('sources');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIntegration, setSelectedIntegration] = useState<IntegrationID | null>(null);

    useEffect(() => {
        setLocalSettings(initialSettings);
        setIsDirty(false); // Reset dirty state when initial props change
    }, [initialSettings]);

    const handleIntegrationChange = (id: IntegrationID, config: any) => {
        setLocalSettings(prev => ({ ...prev, [id]: config }));
        setIsDirty(true);
        // Go back to the grid view after an update
        setSelectedIntegration(null);
    };

    const handleSaveChanges = () => {
        onSave(localSettings);
        setIsDirty(false);
        onSaveSuccess("Integration settings saved!");
    };


    const integrationList = useMemo(() => {
        return (Object.keys(integrationDetails) as IntegrationID[]).filter(id => 
            integrationDetails[id].name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    const renderGridView = () => (
        <div className="space-y-6">
            <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg flex items-center justify-between">
                <div className="flex items-center">
                    <SparklesIcon className="h-6 w-6 text-indigo-500 mr-3" />
                    <div>
                        <h5 className="font-semibold text-indigo-800 dark:text-indigo-200">Configure Lead Automations</h5>
                        <p className="text-sm text-indigo-700 dark:text-indigo-300">Create rules to automatically respond to new leads via WhatsApp.</p>
                    </div>
                </div>
                <button className="flex items-center text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    Configure <ChevronRightIcon className="h-4 w-4 ml-1" />
                </button>
            </div>
             <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <SearchIcon className="text-gray-400"/>
                </span>
                <input
                    type="search"
                    className="w-full py-2 pl-10 pr-4 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:border-indigo-500"
                    placeholder="Search integrations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {integrationList.map(id => (
                    <IntegrationCard key={id} id={id} status={localSettings[id]?.status || 'disconnected'} details={localSettings[id]} onClick={() => setSelectedIntegration(id)} />
                ))}
            </div>
        </div>
    );
    
    const renderDetailView = () => {
        if (!selectedIntegration) return null;
        
        const integrationConfig = localSettings[selectedIntegration];

        if (selectedIntegration === 'meta') {
            return <FacebookIntegrationView 
                onBack={() => setSelectedIntegration(null)} 
                onUpdate={(newConfig) => handleIntegrationChange('meta', newConfig)}
                initialConfig={integrationConfig as MetaSettings}
            />;
        }

        // Use generic view for all other integrations
        return <GenericIntegrationView
            integration={integrationDetails[selectedIntegration]}
            onBack={() => setSelectedIntegration(null)}
            onUpdate={(newConfig) => handleIntegrationChange(selectedIntegration, newConfig)}
            initialConfig={integrationConfig as any}
        />;
    };

    const renderImportExportView = () => (
        <div className="space-y-6">
             <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border dark:border-gray-700">
                 <div className="flex items-start">
                     <div className="p-3 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 mr-4">
                         <UploadIcon className="h-6 w-6" />
                     </div>
                     <div>
                         <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100">Import Leads</h4>
                         <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                             Bulk upload leads from a CSV or Excel file. This will allow you to map columns from your file to Proplix fields.
                         </p>
                         <button 
                             onClick={onImport}
                             className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 shadow-sm"
                         >
                             Upload File
                         </button>
                     </div>
                 </div>
             </div>

             <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border dark:border-gray-700">
                 <div className="flex items-start">
                     <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-300 mr-4">
                         <DownloadIcon className="h-6 w-6" />
                     </div>
                     <div>
                         <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100">Export Data</h4>
                         <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                             Download a copy of all your leads and their details. Choose your preferred format below.
                         </p>
                         <div className="flex flex-wrap gap-3 mt-4">
                             <button 
                                 onClick={() => onExport('csv')}
                                 className="px-4 py-2 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
                             >
                                 Export as CSV
                             </button>
                             <button 
                                 onClick={() => onExport('excel')}
                                 className="px-4 py-2 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
                             >
                                 Export as Excel
                             </button>
                             <button 
                                 onClick={() => onExport('pdf')}
                                 className="px-4 py-2 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
                             >
                                 Export as PDF
                             </button>
                         </div>
                     </div>
                 </div>
             </div>
        </div>
    );

    return (
        <div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Integrations</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Connect your lead sources to automatically receive new leads in your CRM.</p>
            
            <div className="flex border-b dark:border-gray-700 mb-6">
                <button onClick={() => { setActiveTab('sources'); setSelectedIntegration(null); }} className={`px-4 py-2 text-sm font-medium ${activeTab === 'sources' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>Lead Sources</button>
                <button onClick={() => { setActiveTab('import'); setSelectedIntegration(null); }} className={`px-4 py-2 text-sm font-medium ${activeTab === 'import' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>Import/Export</button>
            </div>
            
            {activeTab === 'sources' && (selectedIntegration ? renderDetailView() : renderGridView())}
            {activeTab === 'import' && renderImportExportView()}
            
            {isDirty && activeTab === 'sources' && (
                <div className="text-right mt-8 border-t dark:border-gray-700 pt-5">
                    <button type="button" onClick={handleSaveChanges} className="px-6 py-2.5 bg-indigo-600 text-sm font-semibold text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700">
                        Save Changes
                    </button>
                </div>
            )}

        </div>
    );
};