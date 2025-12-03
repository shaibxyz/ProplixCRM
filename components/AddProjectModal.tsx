
import React, { useState, useEffect } from 'react';
import { XIcon } from './icons';
import { Project } from '../types';

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (projectData: Omit<Project, 'id'>, id?: string) => void;
  projectToEdit?: Project | null;
}

export const AddProjectModal: React.FC<AddProjectModalProps> = ({ isOpen, onClose, onSave, projectToEdit }) => {
  const isEditing = !!projectToEdit;
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState<Project['status']>('Ongoing');

  useEffect(() => {
    if (isOpen) {
        setName(projectToEdit?.name || '');
        setLocation(projectToEdit?.location || '');
        setStatus(projectToEdit?.status || 'Ongoing');
    }
  }, [isOpen, projectToEdit]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && location.trim()) {
      onSave({ name, location, status }, projectToEdit?.id);
    }
  };
  
  if (!isOpen) return null;

  // If it's an edit operation, we render as a full page.
  const isPageMode = isEditing; 

  const containerClasses = isPageMode 
    ? "h-full bg-white dark:bg-gray-800 shadow-md rounded-lg flex flex-col animate-fade-in" 
    : "fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center";

  const contentClasses = isPageMode
    ? "w-full max-w-3xl mx-auto"
    : "bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md m-4";

  return (
    <div className={containerClasses}>
      <div className={contentClasses}>
        <div className={`flex justify-between items-center p-4 border-b dark:border-gray-700 ${isPageMode ? 'bg-white dark:bg-gray-800' : ''}`}>
          {isPageMode ? (
               <div className="flex items-center">
                 <button onClick={onClose} className="mr-4 p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 flex items-center text-sm font-medium">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back
                 </button>
                 <h2 className="text-xl font-bold dark:text-gray-100">Edit Project</h2>
               </div>
          ) : (
              <>
                <h2 className="text-lg font-semibold dark:text-gray-100">Add New Project</h2>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                    <XIcon />
                </button>
              </>
          )}
          {/* Header Action for Page Mode */}
          {isPageMode && (
             <button 
                onClick={handleSubmit} 
                disabled={!name.trim() || !location.trim()}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 shadow-sm disabled:opacity-50"
             >
                 Save
             </button>
          )}
        </div>
        <form onSubmit={handleSubmit} className={isPageMode ? "p-6" : ""}>
          <div className={isPageMode ? "space-y-6 max-w-xl" : "p-6 space-y-4"}>
            <div>
              <label htmlFor="projectName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Project Name</label>
              <input type="text" id="projectName" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="e.g., Prestige Lakeside Habitat"/>
            </div>
            <div>
              <label htmlFor="projectLocation" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Location</label>
              <input type="text" id="projectLocation" value={location} onChange={(e) => setLocation(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" placeholder="e.g., Whitefield, Bangalore"/>
            </div>
            <div>
              <label htmlFor="projectStatus" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select id="projectStatus" value={status} onChange={(e) => setStatus(e.target.value as Project['status'])} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                <option>Ongoing</option>
                <option>Completed</option>
                <option>Upcoming</option>
              </select>
            </div>
          </div>
          {/* Footer Buttons (Hide Cancel in Page Mode as Back is top, Keep Save as duplicate or hide) */}
          {!isPageMode ? (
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
                disabled={!name.trim() || !location.trim()}
                className="px-4 py-2 bg-indigo-600 text-sm font-medium text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                >
                Add Project
                </button>
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
};
