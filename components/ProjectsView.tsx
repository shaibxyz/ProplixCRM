import React from 'react';
import { Project } from '../types';
import { BriefcaseIcon, PlusIcon, PencilIcon } from './icons';

interface ProjectsViewProps {
  projects: Project[];
  onAddProject: () => void;
  onEditProject: (project: Project) => void;
}

const statusColorMap: Record<Project['status'], string> = {
  Ongoing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200',
  Completed: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
  Upcoming: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200',
};

const ProjectCard: React.FC<{ project: Project; onEdit: (project: Project) => void }> = ({ project, onEdit }) => (
    <button
        onClick={() => onEdit(project)}
        className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-indigo-400 dark:hover:shadow-indigo-500/10 transition-all text-left w-full group"
    >
        <div className="flex justify-between items-start">
            <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100 pr-2">{project.name}</h4>
            <span className={`px-2 py-1 text-xs font-semibold leading-tight rounded-full ${statusColorMap[project.status]} flex-shrink-0`}>
                {project.status}
            </span>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{project.location}</p>
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center text-sm text-gray-600 dark:text-gray-300">
            <div className="flex gap-4">
                <span>Leads: <strong>12</strong></span>
                <span>Converted: <strong>3</strong></span>
            </div>
             <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center text-indigo-600 dark:text-indigo-400">
                <PencilIcon className="h-4 w-4 mr-1" />
                <span>Edit</span>
            </div>
        </div>
    </button>
);


export const ProjectsView: React.FC<ProjectsViewProps> = ({ projects, onAddProject, onEditProject }) => {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
            <BriefcaseIcon className="w-8 h-8 text-indigo-500 mr-3" />
            <h3 className="text-3xl font-medium text-gray-700 dark:text-gray-200">Projects</h3>
        </div>
        <button 
          onClick={onAddProject}
          className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <PlusIcon />
          <span className="ml-2">Add Project</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 gap-6 mt-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map(project => (
              <ProjectCard key={project.id} project={project} onEdit={onEditProject} />
          ))}
      </div>
      {projects.length === 0 && (
          <div className="mt-8 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md flex flex-col items-center justify-center text-center">
            <BriefcaseIcon className="w-16 h-16 text-indigo-300 mb-4" />
            <h4 className="text-xl font-semibold text-gray-800 dark:text-gray-100">No Projects Found</h4>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Click "Add Project" to get started and organize your leads.</p>
        </div>
      )}
    </div>
  );
};