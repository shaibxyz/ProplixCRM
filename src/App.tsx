
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { LeadDetailModal } from './components/LeadDetailModal';
import { AddActivityModal } from './components/AddActivityModal';
import { AddLeadModal } from './components/AddLeadModal';
import { Lead, ActivityType, View, User, Project, AppSettings, UserProfile } from './types';
import { ActionsView } from './components/ActionsView';
import { Reports } from './components/Reports';
import { Settings } from './components/Settings';
import { LeadListView } from './components/LeadListView';
import { AudioPlayerModal } from './components/AudioPlayerModal';
import { Notifications } from './components/Notifications';
import { ProjectsView } from './components/ProjectsView';
import { AddProjectModal } from './components/AddProjectModal';
import { isOverdue, isToday } from './utils/dateHelpers';
import { ImportLeadsModal } from './components/ImportLeadsModal';
import { Auth } from './components/Auth';
import { exportLeadsToCSV } from './utils/csv';
import { exportLeadsToExcel } from './utils/excel';
import { exportLeadsToPDF } from './utils/pdf';

const API_URL = '/api'; 

const defaultSettings: AppSettings = {
  personalisation: { defaultView: View.Dashboard, defaultSendingChannel: 'whatsapp', displayName: 'first_word' },
  notifications: { email: { followUpReminders: true, newLeadAssigned: false }, inApp: { overdueAlerts: true, newLeadAlerts: true }},
  integrations: {
    meta: { appId: '', appSecret: '', pageId: '', pageName: '', status: 'disconnected' },
    googleAds: { developerToken: '', customerId: '', status: 'disconnected' },
    linkedIn: { status: 'disconnected' },
    wordPress: { status: 'disconnected' },
    whatsApp: { status: 'disconnected' },
    googleForms: { status: 'disconnected' },
  }
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  const [leads, setLeads] = useState<Lead[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isAddActivityModalOpen, setIsAddActivityModalOpen] = useState<boolean>(false);
  const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState<boolean>(false);
  const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState<boolean>(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<View>(View.Dashboard);
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('proplix-settings');
      return saved ? JSON.parse(saved) : defaultSettings;
    } catch { return defaultSettings; }
  });
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') as 'light' | 'dark') || 'light');

  // Load Session
  useEffect(() => {
    const storedUser = localStorage.getItem('proplix_user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if(user && user.id) {
            handleLoginSuccess(user);
        } else {
            handleLogout();
        }
      } catch (e) {
        handleLogout();
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Auth Handlers
  const handleLoginSuccess = useCallback((user: UserProfile) => {
    localStorage.setItem('proplix_user', JSON.stringify(user));
    setCurrentUser(user);
    setIsAuthenticated(true);
    fetchInitialData(user.id, user.role);
    setActiveView(settings.personalisation.defaultView);
  }, [settings.personalisation.defaultView]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('proplix_user');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setLeads([]);
    setProjects([]);
    setUsers([]);
  }, []);

  // Data Fetching
  const fetchInitialData = useCallback(async (userId: string, role: string) => {
    try {
      const res = await fetch(`${API_URL}/index.php?action=init_data&user_id=${userId}&role=${role}`);
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects || []);
        setUsers(data.users || []);
        setLeads(data.leads || []);
      } else {
        console.error('Failed to fetch data', data.message);
      }
    } catch (e) {
      console.error("Fetch error:", e);
    }
  }, []);

  // Handlers (Placeholders for now, connect to API.php endpoints)
  const handleThemeChange = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const handleUpdateLead = (id: string, data: any) => console.log('Update', id, data); 
  const handleAddActivity = (type: ActivityType, details: string) => console.log('Act', type, details);
  const handleSaveProject = (data: any, id?: string) => console.log('Proj', data, id);
  const handleSelectLead = (lead: Lead) => { setSelectedLead(lead); setActiveView(View.LeadDetail); };
  const handleCloseDetailView = () => setActiveView(View.Leads);
  const handleLogActivityAction = async (id: string, action: string) => { console.log(id, action); };

  const filteredLeads = useMemo(() => leads.filter(l => 
    l.name.toLowerCase().includes(searchTerm.toLowerCase())
  ), [leads, searchTerm]);

  const actionCounts = useMemo(() => {
    const counts = { overdue: 0, dueToday: 0, upcoming: 0 };
    leads.forEach(l => {
      if (l.followUpAt) {
        if (isOverdue(l.followUpAt)) counts.overdue++;
        else if (isToday(l.followUpAt)) counts.dueToday++;
        else counts.upcoming++;
      }
    });
    return counts;
  }, [leads]);
  
  if (!isAuthenticated || !currentUser) {
    return <Auth onLogin={handleLoginSuccess} apiUrl={API_URL} />;
  }

  const renderContent = () => {
    switch(activeView) {
      case View.Dashboard: return <Dashboard leads={filteredLeads} onSelectLead={handleSelectLead} onLogAction={handleLogActivityAction} onAddInstantActivity={()=>{}} defaultSendingChannel={settings.personalisation.defaultSendingChannel} />;
      case View.Leads: return <LeadListView leads={filteredLeads} onSelectLead={handleSelectLead} onLogAction={handleLogActivityAction} onAddInstantActivity={()=>{}} onExport={exportLeadsToCSV} onImport={()=>{}} onBulkAssign={()=>{}} onDelete={()=>{}} users={users} defaultSendingChannel={settings.personalisation.defaultSendingChannel} />;
      case View.Projects: return <ProjectsView projects={projects} onAddProject={() => setIsAddProjectModalOpen(true)} onEditProject={() => {}} />;
      case View.Actions: return <ActionsView leads={leads} onSelectLead={handleSelectLead} />;
      case View.Reports: return <Reports />;
      case View.Notifications: return <Notifications />;
      case View.Settings: return <Settings theme={theme} onThemeChange={handleThemeChange} settings={settings} onSettingsChange={()=>{}} currentUser={currentUser} onUpdateProfile={()=>{}} onImport={()=>{}} onExport={()=>{}} />;
      case View.LeadDetail: return selectedLead ? <LeadDetailModal lead={selectedLead} isOpen={true} onClose={handleCloseDetailView} onAddActivity={() => setIsAddActivityModalOpen(true)} onUpdateLead={handleUpdateLead} onUpdateActivity={()=>{}} onLogAction={handleLogActivityAction} onPlayAudio={()=>{}} onAddInstantActivity={()=>{}} onScheduleAction={()=>{}} onMarkDone={()=>{}} onFileUpload={()=>{}} projects={projects} defaultSendingChannel={settings.personalisation.defaultSendingChannel} /> : null;
      default: return <Dashboard leads={filteredLeads} onSelectLead={handleSelectLead} onLogAction={handleLogActivityAction} onAddInstantActivity={()=>{}} defaultSendingChannel={settings.personalisation.defaultSendingChannel} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Layout 
        activeView={activeView} 
        onViewChange={setActiveView}
        onSearchChange={setSearchTerm}
        onAddLead={() => setIsAddLeadModalOpen(true)}
        actionCounts={actionCounts}
        currentUser={currentUser}
        onLogout={handleLogout}
      >
        {renderContent()}
      </Layout>
      
      {isAddActivityModalOpen && selectedLead && <AddActivityModal isOpen={true} onClose={() => setIsAddActivityModalOpen(false)} onAddActivity={handleAddActivity} />}
      {isAddLeadModalOpen && <AddLeadModal isOpen={true} onClose={() => setIsAddLeadModalOpen(false)} onAddLead={() => {}} users={users} projects={projects} />}
      {isAddProjectModalOpen && <AddProjectModal isOpen={true} onClose={() => setIsAddProjectModalOpen(false)} onSave={handleSaveProject} projectToEdit={null} />}
    </div>
  );
};

export default App;
