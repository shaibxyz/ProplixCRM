

import React, { useState, useEffect } from 'react';
import { XIcon } from './icons';
import { LeadStatus, User, Lead, Project } from '../types';
import { isValidPhoneNumber } from 'libphonenumber-js';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLead: (leadData: Omit<Lead, 'id' | 'activities' | 'assignedTo' | 'lastContacted' | 'phone_e164'>) => void;
  users: User[];
  projects: Project[];
}

interface FormErrors {
    name?: string;
    phone?: string;
}

export const AddLeadModal: React.FC<AddLeadModalProps> = ({ isOpen, onClose, onAddLead, users, projects }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<LeadStatus>(LeadStatus.New);
  const [source, setSource] = useState('Website');
  const [projectId, setProjectId] = useState('');
  const [propertyInterest, setPropertyInterest] = useState('3BHK Flat');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isFormValid, setIsFormValid] = useState(false);

  useEffect(() => {
    if (isOpen && projects.length > 0 && !projectId) {
        setProjectId(projects[0].id);
    }
  }, [isOpen, projects, projectId]);

  useEffect(() => {
    const validateForm = () => {
        const newErrors: FormErrors = {};
        if (!name.trim()) newErrors.name = "Name is required.";
        if (!phone.trim()) {
            newErrors.phone = "Phone number is required.";
        } else if (!isValidPhoneNumber(phone, 'IN')) {
            newErrors.phone = "Invalid phone number for India.";
        }
        setErrors(newErrors);
        setIsFormValid(Object.keys(newErrors).length === 0);
    }
    validateForm();
  }, [name, phone]);
  
  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid) {
      const selectedProject = projects.find(p => p.id === projectId);
      if (!selectedProject) {
          console.error("Selected project not found!");
          return;
      }
      onAddLead({
        name,
        phone,
        email,
        status,
        rating: 3, // Default rating
        source,
        project: selectedProject,
        propertyInterest,
        budgetMin: parseInt(budgetMin, 10) || 0,
        budgetMax: parseInt(budgetMax, 10) || 0,
      });
      // Reset form
      setName('');
      setPhone('');
      setEmail('');
      setBudgetMin('');
      setBudgetMax('');
      setErrors({});
    }
  };
  
  const inputClass = "mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl m-4 animate-fade-in-up">
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-lg font-semibold dark:text-gray-100">Add New Lead</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            
            {/* Section 1: Client Details */}
            <section>
                <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 border-b dark:border-gray-700 pb-2 mb-4">Client Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                        <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} placeholder="e.g., Aarav Sharma"/>
                        {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone Number</label>
                        <div className="relative mt-1">
                             <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <span className="text-gray-500 sm:text-sm">+91</span>
                             </div>
                             <input 
                                type="tel" 
                                id="phone" 
                                value={phone} 
                                onChange={(e) => setPhone(e.target.value)} 
                                required 
                                className={`${inputClass} pl-9`}
                                placeholder="98765 43210"
                             />
                        </div>
                        {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address (Optional)</label>
                        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="aarav.sharma@example.com"/>
                    </div>
                </div>
            </section>

            {/* Section 2: Property Requirements */}
            <section>
                <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 border-b dark:border-gray-700 pb-2 mb-4">Property Requirements</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label htmlFor="project" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Project Interest</label>
                        <select id="project" value={projectId} onChange={(e) => setProjectId(e.target.value)} className={inputClass}>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label htmlFor="propertyInterest" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Property Type</label>
                        <select id="propertyInterest" value={propertyInterest} onChange={(e) => setPropertyInterest(e.target.value)} className={inputClass}>
                            <option>3BHK Flat</option>
                            <option>2BHK Apartment</option>
                            <option>Plot</option>
                            <option>Villa</option>
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Budget Range (Optional)</label>
                        <div className="flex items-center space-x-2 mt-1">
                            <div className="relative flex-1">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500 sm:text-sm">₹</span>
                                <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} className={`${inputClass} pl-7`} placeholder="Minimum"/>
                            </div>
                            <span className="text-gray-500 dark:text-gray-400">to</span>
                            <div className="relative flex-1">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500 sm:text-sm">₹</span>
                                <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} className={`${inputClass} pl-7`} placeholder="Maximum"/>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            
            {/* Section 3: Lead Information */}
            <section>
                <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 border-b dark:border-gray-700 pb-2 mb-4">Lead Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                        <select id="status" value={status} onChange={(e) => setStatus(e.target.value as LeadStatus)} className={inputClass}>
                            {Object.values(LeadStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="source" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Lead Source</label>
                        <select id="source" value={source} onChange={(e) => setSource(e.target.value)} className={inputClass}>
                            <option>Website</option>
                            <option>Referral</option>
                            <option>Walk-in</option>
                            <option>Ad</option>
                        </select>
                    </div>
                </div>
            </section>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 dark:border-t dark:border-gray-700 px-6 py-4 flex justify-end space-x-3 rounded-b-lg">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid}
              className="px-4 py-2 bg-indigo-600 text-sm font-medium text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Lead
            </button>
          </div>
        </form>
        {/* FIX: Removed invalid `jsx` prop from style tag and used a template literal for CSS. */}
        <style>{`
            @keyframes fade-in-up {
                from { opacity: 0; transform: translateY(20px) scale(0.98); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
            .animate-fade-in-up {
                animation: fade-in-up 0.3s ease-out forwards;
            }
        `}</style>
      </div>
    </div>
  );
};