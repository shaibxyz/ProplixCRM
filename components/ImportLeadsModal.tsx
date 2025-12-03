

import React, { useState, useCallback } from 'react';
import { XIcon, UploadIcon, CheckIcon, ChevronRightIcon } from './icons';
import { Lead, LeadStatus, Project } from '../types';
import { parseCSVFile } from '../utils/csv';

interface ImportLeadsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (leads: Omit<Lead, 'id' | 'activities' | 'assignedTo' | 'lastContacted'>[]) => void;
  projects: Project[];
  existingLeads: Lead[];
}

type ImportStep = 'upload' | 'map' | 'preview';
// FIX: Created a specific type for mapping values for better type safety.
type MappingValue = keyof Omit<Lead, 'id' | 'activities' | 'assignedTo' | 'lastContacted' | 'project' | 'temperature' | 'phone_e164'> | 'projectId' | 'ignore';
type Mapping = { [key: string]: MappingValue };

const crmFields: MappingValue[] = [
    'name', 'phone', 'email', 'status', 'rating', 'source', 'projectId', 
    'propertyInterest', 'budgetMin', 'budgetMax'
];

// FIX: Corrected the type of requiredFields to match the values being checked.
const requiredFields: MappingValue[] = ['name', 'phone'];


export const ImportLeadsModal: React.FC<ImportLeadsModalProps> = ({ isOpen, onClose, onImport, projects, existingLeads }) => {
    const [step, setStep] = useState<ImportStep>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [headers, setHeaders] = useState<string[]>([]);
    const [data, setData] = useState<any[]>([]);
    const [mapping, setMapping] = useState<Mapping>({});

    const resetState = () => {
        setStep('upload');
        setFile(null);
        setHeaders([]);
        setData([]);
        setMapping({});
    };

    const handleClose = () => {
        resetState();
        onClose();
    };

    const handleFileChange = async (selectedFile: File) => {
        if (selectedFile) {
            setFile(selectedFile);
            try {
                const { headers, data } = await parseCSVFile(selectedFile);
                setHeaders(headers);
                setData(data);
                
                // Auto-map headers to CRM fields
                const initialMapping: Mapping = {};
                headers.forEach(header => {
                    const lowerHeader = header.toLowerCase().replace(/ /g, '');
                    const foundField = crmFields.find(field => field !== 'ignore' && lowerHeader.includes(field.toLowerCase()));
                    initialMapping[header] = foundField || 'ignore';
                });
                setMapping(initialMapping);
                setStep('map');
            } catch (error) {
                console.error("Error parsing file:", error);
                alert("Could not parse the file. Please ensure it's a valid CSV or Excel file.");
                resetState();
            }
        }
    };
    
    const handleMappingChange = (header: string, crmField: string) => {
        setMapping(prev => ({ ...prev, [header]: crmField as MappingValue }));
    };
    
    const isMappingValid = useCallback(() => {
        const mappedFields = Object.values(mapping);
        return requiredFields.every(rf => mappedFields.includes(rf));
    }, [mapping]);

    const processImport = () => {
        const existingPhones = new Set(existingLeads.map(l => l.phone));
        const leadsToImport: Omit<Lead, 'id' | 'activities' | 'assignedTo' | 'lastContacted'>[] = [];

        data.forEach(row => {
            const newLead: any = {
                status: LeadStatus.New, // Default status
                rating: 3, // Default rating
            };
            let isValid = true;
            
            for (const header in mapping) {
                const crmField = mapping[header];
                if (crmField !== 'ignore' && row[header] !== undefined) {
                    if (crmField === 'projectId') {
                        const project = projects.find(p => p.name.toLowerCase() === String(row[header]).toLowerCase());
                        newLead['project'] = project || projects[0];
                    } else if (crmField === 'budgetMin' || crmField === 'budgetMax' || crmField === 'rating') {
                         newLead[crmField] = parseInt(String(row[header]), 10) || 0;
                    } else {
                        newLead[crmField] = String(row[header]);
                    }
                }
            }
            
            // Post-processing and validation
            if (!newLead.phone || existingPhones.has(newLead.phone)) {
                isValid = false;
            }
            if (!newLead.name) {
                isValid = false;
            }
            if (!newLead.project) newLead.project = projects[0];
            
            if (isValid) {
                leadsToImport.push(newLead);
            }
        });
        onImport(leadsToImport);
    };

    if (!isOpen) return null;

    const renderUploadStep = () => (
        <div className="p-8 text-center">
            <label htmlFor="file-upload" className="cursor-pointer">
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-10 hover:border-indigo-500 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <UploadIcon className="w-12 h-12 text-gray-400 mb-2"/>
                    <p className="font-semibold text-gray-700 dark:text-gray-200">Click to upload or drag and drop</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">CSV or Excel files</p>
                </div>
                <input id="file-upload" type="file" className="hidden" accept=".csv, .xlsx, .xls" onChange={e => e.target.files && handleFileChange(e.target.files[0])}/>
            </label>
        </div>
    );
    
    const renderMapStep = () => (
        <div className="p-6">
            <h3 className="text-md font-semibold text-gray-800 dark:text-gray-100 mb-2">Map Columns to CRM Fields</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Match the columns from your file to the corresponding fields in Proplix. <span className="font-semibold">Name</span> and <span className="font-semibold">Phone</span> are required.</p>
            <div className="max-h-80 overflow-y-auto space-y-3 pr-2">
                {headers.map(header => (
                    <div key={header} className="grid grid-cols-2 gap-4 items-center">
                        <span className="font-medium text-gray-600 dark:text-gray-300 truncate" title={header}>{header}</span>
                        <select
                            value={mapping[header] || 'ignore'}
                            onChange={e => handleMappingChange(header, e.target.value)}
                            className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        >
                            <option value="ignore">-- Ignore --</option>
                            {crmFields.map(field => (
                                <option key={field} value={field}>
                                    {field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')}
                                </option>
                            ))}
                        </select>
                    </div>
                ))}
            </div>
        </div>
    );
    
    const renderPreviewStep = () => {
        const existingPhones = new Set(existingLeads.map(l => l.phone));
        const processedData = data.slice(0, 5).map(row => {
            let phone = '';
            for (const header in mapping) {
                if (mapping[header] === 'phone') {
                    phone = String(row[header] || '');
                    break;
                }
            }
            return { ...row, isDuplicate: existingPhones.has(phone) };
        });

        return (
            <div className="p-6">
                <h3 className="text-md font-semibold text-gray-800 dark:text-gray-100 mb-2">Preview Import</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Here's a preview of the first 5 rows. Duplicates (based on phone number) will be skipped.</p>
                 <div className="overflow-x-auto border dark:border-gray-700 rounded-lg">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                {headers.map(header => mapping[header] !== 'ignore' && <th key={header} className="p-2 text-left font-semibold text-gray-600 dark:text-gray-300">{header}</th>)}
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y dark:divide-gray-700">
                            {processedData.map((row, rowIndex) => (
                                <tr key={rowIndex} className={row.isDuplicate ? 'bg-red-50 dark:bg-red-900/20 text-gray-400' : ''}>
                                    {headers.map(header => mapping[header] !== 'ignore' && <td key={header} className="p-2 truncate">{row[header] || ''}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl m-4 flex flex-col">
                <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
                    <h2 className="text-lg font-semibold dark:text-gray-100">Import Leads ({step.charAt(0).toUpperCase() + step.slice(1)})</h2>
                    <button onClick={handleClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                        <XIcon />
                    </button>
                </div>

                {step === 'upload' && renderUploadStep()}
                {step === 'map' && renderMapStep()}
                {step === 'preview' && renderPreviewStep()}
                
                <div className="bg-gray-50 dark:bg-gray-800 px-6 py-3 flex justify-between items-center border-t dark:border-gray-700 rounded-b-lg">
                    <div>
                        {step !== 'upload' && (
                           <button
                             type="button"
                             onClick={() => setStep(step === 'map' ? 'upload' : 'map')}
                              className="px-4 py-2 bg-white dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
                           >
                             Back
                           </button>
                        )}
                    </div>
                    <div className="flex space-x-3">
                        <button
                            type="button"
                            onClick={handleClose}
                           className="px-4 py-2 bg-white dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
                        >
                            Cancel
                        </button>
                        {step === 'map' && (
                            <button
                                type="button"
                                onClick={() => setStep('preview')}
                                disabled={!isMappingValid()}
                                className="px-4 py-2 bg-indigo-600 text-sm font-medium text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 flex items-center"
                            >
                                Next: Preview <ChevronRightIcon className="h-4 w-4 ml-1"/>
                            </button>
                        )}
                         {step === 'preview' && (
                            <button
                                type="button"
                                onClick={processImport}
                                className="px-4 py-2 bg-green-600 text-sm font-medium text-white rounded-md hover:bg-green-700 flex items-center"
                            >
                                <CheckIcon className="h-4 w-4 mr-1.5"/> Confirm Import
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};