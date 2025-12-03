
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { LeadDetailModal } from './components/LeadDetailModal';
import { AddActivityModal } from './components/AddActivityModal';
import { AddLeadModal } from './components/AddLeadModal';
import { Lead, Activity, ActivityType, View, User, LeadStatus, Project, AppSettings, UserProfile } from './types';
import { leads as initialLeads, users, projects as initialProjects } from './services/mockData';
import { ActionsView } from './components/ActionsView';
import { Reports } from './components/Reports';
import { Settings } from './components/Settings';
import { LeadListView } from './components/LeadListView';
import { AudioPlayerModal } from './components/AudioPlayerModal';
import { Notifications } from './components/Notifications';
import { parsePhoneNumber } from 'libphonenumber-js';
import { ProjectsView } from './components/ProjectsView';
import { AddProjectModal } from './components/AddProjectModal';
import { isOverdue, isToday } from './utils/dateHelpers';
import { ImportLeadsModal } from './components/ImportLeadsModal';
import { exportLeadsToCSV } from './utils/csv';
import { exportLeadsToExcel } from './utils/excel';
import { exportLeadsToPDF } from './utils/pdf';


const defaultSettings: AppSettings = {
  personalisation: {
    defaultView: View.Dashboard,
    defaultSendingChannel: 'whatsapp',
    displayName: 'first_word',
  },
  notifications: {
    email: {
      followUpReminders: true,
      newLeadAssigned: false,
    },
    inApp: {
      overdueAlerts: true,
      newLeadAlerts: true,
    }
  },
  integrations: {
    meta: {
      appId: '',
      appSecret: '',
      pageId: '',
      pageName: '',
      status: 'disconnected',
    },
    googleAds: {
      developerToken: '',
      customerId: '',
      status: 'disconnected',
    },
    linkedIn: { status: 'disconnected' },
    wordPress: { status: 'disconnected' },
    whatsApp: { status: 'disconnected' },
    googleForms: { status: 'disconnected' },
  }
};

const initialUserProfile: UserProfile = {
    name: 'Ravi Kumar',
    email: 'ravi.kumar@example.com',
    avatarUrl: 'https://i.pravatar.cc/150?u=user1',
    phone: '+91 98765 43210',
    whatsapp: '+91 98765 43210',
    company: 'Proplix Realty',
    country: 'India',
};


const App: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  
  // Load user profile from local storage if available
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
      try {
          const saved = localStorage.getItem('proplix-user-profile');
          return saved ? JSON.parse(saved) : initialUserProfile;
      } catch {
          return initialUserProfile;
      }
  });

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isAddActivityModalOpen, setIsAddActivityModalOpen] = useState<boolean>(false);
  const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState<boolean>(false);
  const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState<boolean>(false); // Kept for "Add New" modal flow
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('proplix-settings');
      const savedSettings = saved ? JSON.parse(saved) : {};
      // Deep merge with defaults to handle cases where new settings are added
      return {
        personalisation: { ...defaultSettings.personalisation, ...savedSettings.personalisation },
        notifications: {
          email: { ...defaultSettings.notifications.email, ...savedSettings.notifications.email },
          inApp: { ...defaultSettings.notifications.inApp, ...savedSettings.notifications.inApp },
        },
        integrations: {
            ...defaultSettings.integrations,
            ...savedSettings.integrations,
            meta: { ...defaultSettings.integrations.meta, ...savedSettings.integrations?.meta },
            googleAds: { ...defaultSettings.integrations.googleAds, ...savedSettings.integrations?.googleAds },
        }
      };
    } catch {
      return defaultSettings;
    }
  });
  
  const [activeView, setActiveView] = useState<View>(settings.personalisation.defaultView);
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches && !localStorage.getItem('theme')) {
        return 'dark';
    }
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleThemeChange = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };
  
  const handleSettingsChange = useCallback((newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('proplix-settings', JSON.stringify(newSettings));
    // If the default view has changed, update the active view
    if (newSettings.personalisation.defaultView !== activeView) {
      setActiveView(newSettings.personalisation.defaultView);
    }
  }, [activeView]);
  
  const handleUpdateProfile = useCallback((newProfile: UserProfile) => {
      setCurrentUser(newProfile);
      localStorage.setItem('proplix-user-profile', JSON.stringify(newProfile));
  }, []);

  const handleSelectLead = useCallback((lead: Lead) => {
    setSelectedLead(lead);
    setActiveView(View.LeadDetail);
  }, []);

  const handleCloseDetailView = useCallback(() => {
    setSelectedLead(null);
    setActiveView(View.Leads);
  }, []);

  const handleOpenAddActivityModal = useCallback(() => {
    setIsAddActivityModalOpen(true);
  }, []);

  const handleCloseAddActivityModal = useCallback(() => {
    setIsAddActivityModalOpen(false);
  }, []);
  
  const handleOpenAddLeadModal = useCallback(() => {
    setIsAddLeadModalOpen(true);
  }, []);

  const handleCloseAddLeadModal = useCallback(() => {
    setIsAddLeadModalOpen(false);
  }, []);
  
  const handleOpenAddProjectModal = useCallback(() => {
    setEditingProject(null);
    setIsAddProjectModalOpen(true); // Keep as modal for adding
  }, []);
  
  const handleOpenEditProjectModal = useCallback((project: Project) => {
    setEditingProject(project);
    setActiveView(View.ProjectDetail); // Use page for editing
  }, []);

  const handleCloseAddProjectModal = useCallback(() => {
    setIsAddProjectModalOpen(false);
    setEditingProject(null);
  }, []);

  const handleCloseProjectDetailView = useCallback(() => {
     setEditingProject(null);
     setActiveView(View.Projects);
  }, []);

  const handleOpenImportModal = useCallback(() => {
    setIsImportModalOpen(true);
  }, []);

  const handleCloseImportModal = useCallback(() => {
    setIsImportModalOpen(false);
  }, []);
  
  const handleImportLeads = useCallback((importedLeads: Omit<Lead, 'id' | 'activities' | 'assignedTo' | 'lastContacted'>[]) => {
    const existingPhones = new Set(leads.map(lead => lead.phone));
    const newLeads: Lead[] = [];

    importedLeads.forEach(importedLead => {
      if (!existingPhones.has(importedLead.phone)) {
        const phoneNumber = parsePhoneNumber(importedLead.phone, 'IN');
        newLeads.push({
          ...importedLead,
          id: `lead_${Date.now()}_${Math.random()}`,
          activities: [{
            id: `act_${Date.now()}_init`,
            type: ActivityType.System,
            timestamp: new Date().toISOString(),
            details: 'Lead imported via CSV.',
            user: users[0]
          }],
          assignedTo: users[0], // Assign to default user
          lastContacted: new Date().toISOString(),
          phone_e164: phoneNumber ? phoneNumber.format('E.164') : undefined,
        });
        existingPhones.add(importedLead.phone);
      }
    });

    setLeads(prevLeads => [...newLeads, ...prevLeads]);
    handleCloseImportModal();
  }, [leads, handleCloseImportModal]);
  
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => 
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.project.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [leads, searchTerm]);

  const handleExport = useCallback((format: 'csv' | 'excel' | 'pdf', dataToExport?: Lead[]) => {
    const leadsToExport = dataToExport || filteredLeads;
    switch (format) {
      case 'csv':
        exportLeadsToCSV(leadsToExport);
        break;
      case 'excel':
        exportLeadsToExcel(leadsToExport);
        break;
      case 'pdf':
        exportLeadsToPDF(leadsToExport);
        break;
      default:
        console.error("Unsupported export format");
    }
  }, [filteredLeads]);

  const handleSaveProject = useCallback((projectData: Omit<Project, 'id'>, id?: string) => {
    if (id) { // Editing existing project
      setProjects(prevProjects => 
        prevProjects.map(p => p.id === id ? { ...p, ...projectData } : p)
      );
      handleCloseProjectDetailView();
    } else { // Adding new project
      const newProject: Project = {
        ...projectData,
        id: `proj_${Date.now()}`,
      };
      setProjects(prevProjects => [newProject, ...prevProjects]);
      handleCloseAddProjectModal();
    }
  }, [handleCloseAddProjectModal, handleCloseProjectDetailView]);

  const handleAddLead = useCallback((newLeadData: Omit<Lead, 'id' | 'activities' | 'assignedTo' | 'lastContacted' | 'phone_e164'>) => {
      const phoneNumber = parsePhoneNumber(newLeadData.phone, 'IN');
      const newLead: Lead = {
          ...newLeadData,
          id: `lead_${Date.now()}`,
          activities: [{
             id: `act_${Date.now()}_init`,
             type: ActivityType.System,
             timestamp: new Date().toISOString(),
             details: 'Lead created manually.',
             user: users[0]
          }],
          assignedTo: users[0], // Assign to default user
          lastContacted: new Date().toISOString(),
          phone_e164: phoneNumber ? phoneNumber.format('E.164') : undefined,
      };
      setLeads(prevLeads => [newLead, ...prevLeads]);
      handleCloseAddLeadModal();
  }, [handleCloseAddLeadModal]);

  const handleUpdateLead = useCallback((leadId: string, updatedData: Partial<Lead>) => {
    let newlyUpdatedLead: Lead | null = null;
    const leadUser = { id: 'current_user', name: currentUser.name, avatarUrl: currentUser.avatarUrl };

    const updatedLeads = leads.map(lead => {
        if (lead.id === leadId) {
            // Logic to automatically log system events
            const newActivities: Activity[] = [];
            
            if (updatedData.status && updatedData.status !== lead.status) {
                newActivities.push({
                    id: `act_${Date.now()}_status`,
                    type: ActivityType.System,
                    timestamp: new Date().toISOString(),
                    details: `Status changed from ${lead.status} to ${updatedData.status}`,
                    user: leadUser
                });
            }

            if (updatedData.assignedTo && updatedData.assignedTo.id !== lead.assignedTo.id) {
                 newActivities.push({
                    id: `act_${Date.now()}_assign`,
                    type: ActivityType.System,
                    timestamp: new Date().toISOString(),
                    details: `Assigned to ${updatedData.assignedTo.name}`,
                    user: leadUser
                });
            }

             if (updatedData.temperature && updatedData.temperature !== lead.temperature) {
                 newActivities.push({
                    id: `act_${Date.now()}_temp`,
                    type: ActivityType.System,
                    timestamp: new Date().toISOString(),
                    details: `Temperature updated to ${updatedData.temperature}`,
                    user: leadUser
                });
            }

            newlyUpdatedLead = { 
                ...lead, 
                ...updatedData,
                activities: [...newActivities, ...lead.activities] // Prepend new system activities
            };
            return newlyUpdatedLead;
        }
        return lead;
    });
    setLeads(updatedLeads);

    if (selectedLead && selectedLead.id === leadId && newlyUpdatedLead) {
        setSelectedLead(newlyUpdatedLead);
    }
  }, [leads, selectedLead, currentUser]);

  const handleBulkAssign = useCallback((leadIds: string[], userId: string) => {
      const assignedUser = users.find(u => u.id === userId);
      const leadUser = { id: 'current_user', name: currentUser.name, avatarUrl: currentUser.avatarUrl };
      if (!assignedUser) return;
      
      const updatedLeads = leads.map(lead => {
          if (leadIds.includes(lead.id)) {
               // Log system activity for assignment
               const newActivity: Activity = {
                    id: `act_${Date.now()}_${lead.id}_assign`,
                    type: ActivityType.System,
                    timestamp: new Date().toISOString(),
                    details: `Bulk assigned to ${assignedUser.name}`,
                    user: leadUser
               };
               return {
                   ...lead,
                   assignedTo: assignedUser,
                   activities: [newActivity, ...lead.activities]
               };
          }
          return lead;
      });
      setLeads(updatedLeads);
  }, [leads, currentUser]);

  const handleDeleteLead = useCallback((leadIds: string[]) => {
      setLeads(prevLeads => prevLeads.filter(lead => !leadIds.includes(lead.id)));
  }, []);

  const addActivityToLead = useCallback((leadId: string, activityType: ActivityType, details: string, callDuration?: number, recordingUrl?: string, customDate?: string) => {
    const newActivity: Activity = {
      id: `act_${Date.now()}`,
      type: activityType,
      timestamp: customDate || new Date().toISOString(),
      details,
      user: { id: 'current_user', name: currentUser.name, avatarUrl: currentUser.avatarUrl },
      callDuration,
      recording_presigned_url: recordingUrl,
    };

    let updatedSelectedLead: Lead | null = null;
    
    const updatedLeads = leads.map(lead => {
      if (lead.id === leadId) {
        const isSchedulingActivity = activityType === ActivityType.FollowUpScheduled || activityType === ActivityType.FollowUpCleared || activityType === ActivityType.ActionCompleted;
        
        const updatedActivities = [newActivity, ...lead.activities].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        // Update lastContacted if the new activity is recent and not just a scheduling task
        // If adding a backdated activity, we generally don't want to change 'lastContacted' unless it's actually the newest interaction
        let newLastContacted = lead.lastContacted;
        if (!isSchedulingActivity) {
            // Recalculate last interaction based on sorted activities (excluding scheduled ones)
            const lastInteraction = updatedActivities.find(a => 
                a.type !== ActivityType.FollowUpScheduled && 
                a.type !== ActivityType.FollowUpCleared && 
                a.type !== ActivityType.ActionCompleted
            );
            if (lastInteraction) {
                newLastContacted = lastInteraction.timestamp;
            }
        }

        const updatedLead = {
          ...lead,
          activities: updatedActivities,
          lastContacted: newLastContacted,
          status: lead.status === LeadStatus.New && !isSchedulingActivity ? LeadStatus.Contacted : lead.status,
        };
        if (selectedLead && selectedLead.id === leadId) {
            updatedSelectedLead = updatedLead;
        }
        return updatedLead;
      }
      return lead;
    });

    setLeads(updatedLeads);
    if (updatedSelectedLead) {
        setSelectedLead(updatedSelectedLead);
    }
  }, [leads, selectedLead, currentUser]);

  const handleAddActivity = useCallback((
    activityType: ActivityType,
    details: string,
    callDuration?: number,
    recordingUrl?: string,
    customDate?: string
  ) => {
    if (!selectedLead) return;
    addActivityToLead(selectedLead.id, activityType, details, callDuration, recordingUrl, customDate);
    handleCloseAddActivityModal();
  }, [selectedLead, addActivityToLead, handleCloseAddActivityModal]);
  
  const handleUpdateActivity = useCallback((leadId: string, updatedActivity: Activity) => {
    let newlyUpdatedLead: Lead | null = null;
    const updatedLeads = leads.map(lead => {
        if (lead.id === leadId) {
            const updatedActivities = lead.activities.map(activity => 
                activity.id === updatedActivity.id ? updatedActivity : activity
            );
            newlyUpdatedLead = { ...lead, activities: updatedActivities };
            return newlyUpdatedLead;
        }
        return lead;
    });
    setLeads(updatedLeads);

    if (selectedLead && selectedLead.id === leadId && newlyUpdatedLead) {
        setSelectedLead(newlyUpdatedLead);
    }
  }, [leads, selectedLead]);

  const handleScheduleAction = useCallback((leadId: string, actionData: { followUpAt: string | null; actionType?: ActivityType; notes?: string }) => {
    const { followUpAt, actionType, notes } = actionData;
    const leadUser = { id: 'current_user', name: currentUser.name, avatarUrl: currentUser.avatarUrl };

    let newlyUpdatedLead: Lead | null = null;
    
    const updatedLeads = leads.map(lead => {
      if (lead.id === leadId) {
        
        // 1. Create the new activity for the timeline
        let newActivity: Activity;
        if (followUpAt) {
            const details = `${actionType || 'follow-up'}::${notes || ''}`;
            newActivity = {
                id: `act_${Date.now()}`,
                type: ActivityType.FollowUpScheduled,
                timestamp: new Date().toISOString(),
                details,
                user: leadUser, 
            };
        } else {
            newActivity = {
                id: `act_${Date.now()}`,
                type: ActivityType.FollowUpCleared,
                timestamp: new Date().toISOString(),
                details: 'Follow-up cleared.',
                user: leadUser,
            };
        }

        // 2. Create the fully updated lead object in one go
        newlyUpdatedLead = {
            ...lead,
            followUpAt: followUpAt || undefined, // Set or clear the follow-up date
            activities: [newActivity, ...lead.activities], // Add the new activity
        };
        
        return newlyUpdatedLead;
      }
      return lead;
    });

    setLeads(updatedLeads);

    if (selectedLead && selectedLead.id === leadId && newlyUpdatedLead) {
        setSelectedLead(newlyUpdatedLead);
    }
  }, [leads, selectedLead, currentUser]);

  const handleMarkActionDone = useCallback((leadId: string, nextFollowUp: { date?: string, type?: ActivityType, notes?: string } | null) => {
      let newlyUpdatedLead: Lead | null = null;
      const leadUser = { id: 'current_user', name: currentUser.name, avatarUrl: currentUser.avatarUrl };

      const updatedLeads = leads.map(lead => {
          if (lead.id === leadId) {
              const activities = [...lead.activities];
              
              // 1. Log completion
              activities.unshift({
                  id: `act_${Date.now()}_done`,
                  type: ActivityType.ActionCompleted,
                  timestamp: new Date().toISOString(),
                  details: 'Marked previous action as done.',
                  user: leadUser
              });

              // 2. Schedule next or clear
              if (nextFollowUp && nextFollowUp.date) {
                  const details = `${nextFollowUp.type || 'follow-up'}::${nextFollowUp.notes || ''}`;
                  activities.unshift({
                      id: `act_${Date.now()}_next`,
                      type: ActivityType.FollowUpScheduled,
                      timestamp: new Date().toISOString(),
                      details,
                      user: leadUser
                  });
              } else {
                   activities.unshift({
                      id: `act_${Date.now()}_cleared`,
                      type: ActivityType.FollowUpCleared,
                      timestamp: new Date().toISOString(),
                      details: 'No further action scheduled.',
                      user: leadUser
                  });
              }

              newlyUpdatedLead = {
                  ...lead,
                  followUpAt: nextFollowUp?.date || undefined,
                  activities
              };
              return newlyUpdatedLead;
          }
          return lead;
      });
      
      setLeads(updatedLeads);
      if (selectedLead && selectedLead.id === leadId && newlyUpdatedLead) {
          setSelectedLead(newlyUpdatedLead);
      }
  }, [leads, selectedLead, currentUser]);

  const handleFileUpload = useCallback((leadId: string, file: File) => {
      // In a real app, upload to server/S3 and get URL. Here we mock it.
      const mockUrl = URL.createObjectURL(file);
      const leadUser = { id: 'current_user', name: currentUser.name, avatarUrl: currentUser.avatarUrl };
      
      let newlyUpdatedLead: Lead | null = null;
      const updatedLeads = leads.map(lead => {
          if (lead.id === leadId) {
              const newActivity: Activity = {
                  id: `act_${Date.now()}_file`,
                  type: ActivityType.File,
                  timestamp: new Date().toISOString(),
                  details: `Uploaded file: ${file.name}`,
                  user: leadUser,
                  fileName: file.name,
                  fileUrl: mockUrl
              };
              newlyUpdatedLead = { ...lead, activities: [newActivity, ...lead.activities] };
              return newlyUpdatedLead;
          }
          return lead;
      });

      setLeads(updatedLeads);
      if (selectedLead && selectedLead.id === leadId && newlyUpdatedLead) {
          setSelectedLead(newlyUpdatedLead);
      }
  }, [leads, selectedLead, currentUser]);


  // FIX: Explicitly await the promise to ensure the function signature fully resolves to Promise<void>.
  const handleLogActivityAction = useCallback(async (targetId: string, action: string): Promise<void> => {
      // Simulate API call to POST /api/activities/:activityId/action or a similar logging endpoint
      console.log(`Logging action '${action}' for target ID '${targetId}'`);
      // In a real app, you would have:
      // await apiClient.post(`/activities/${targetId}/action`, { action, meta: { platform: 'web' } });
      // You could show a toast notification on success
      return await new Promise(resolve => setTimeout(resolve, 300)); // Simulate network latency
  }, []);
  
// FIX: Add a handleLogout function to pass to the Layout component.
  const handleLogout = useCallback(() => {
    // In a real app, this would clear user session, tokens, etc.
    console.log("Logout triggered.");
  }, []);

  const actionCounts = useMemo(() => {
    const counts = { overdue: 0, dueToday: 0, upcoming: 0 };
    leads.forEach(lead => {
        if (lead.followUpAt) {
            if (isOverdue(lead.followUpAt)) {
                counts.overdue++;
            } else if (isToday(lead.followUpAt)) {
                counts.dueToday++;
            } else {
                counts.upcoming++;
            }
        }
    });
    return counts;
  }, [leads]);

  const renderContent = () => {
    switch(activeView) {
      case View.Dashboard:
        return <Dashboard leads={filteredLeads} onSelectLead={handleSelectLead} onLogAction={handleLogActivityAction} onAddInstantActivity={addActivityToLead} defaultSendingChannel={settings.personalisation.defaultSendingChannel} />;
      case View.Leads:
        return (
            <LeadListView 
                leads={filteredLeads} 
                onSelectLead={handleSelectLead} 
                onLogAction={handleLogActivityAction} 
                onAddInstantActivity={addActivityToLead} 
                onExport={handleExport} 
                onImport={handleOpenImportModal}
                onBulkAssign={handleBulkAssign}
                onDelete={handleDeleteLead}
                users={users}
                defaultSendingChannel={settings.personalisation.defaultSendingChannel}
            />
        );
      case View.Projects:
        return <ProjectsView projects={projects} onAddProject={handleOpenAddProjectModal} onEditProject={handleOpenEditProjectModal} />;
      case View.Actions:
        return <ActionsView leads={leads} onSelectLead={handleSelectLead} />;
      case View.Reports:
        return <Reports />;
      case View.Notifications:
        return <Notifications />;
      case View.Settings:
        return (
            <Settings 
                theme={theme} 
                onThemeChange={handleThemeChange} 
                settings={settings} 
                onSettingsChange={handleSettingsChange} 
                currentUser={currentUser} 
                onUpdateProfile={handleUpdateProfile}
                onImport={handleOpenImportModal}
                onExport={(format) => handleExport(format, leads)}
            />
        );
      case View.LeadDetail:
        return selectedLead ? (
            <LeadDetailModal
              lead={selectedLead}
              isOpen={true} // Always true when in this view
              onClose={handleCloseDetailView} // Back button behavior
              onAddActivity={handleOpenAddActivityModal}
              onUpdateLead={handleUpdateLead}
              onUpdateActivity={handleUpdateActivity}
              onLogAction={handleLogActivityAction}
              onPlayAudio={setPlayingAudioUrl}
              onAddInstantActivity={addActivityToLead}
              onScheduleAction={handleScheduleAction}
              onMarkDone={handleMarkActionDone}
              onFileUpload={handleFileUpload}
              projects={projects}
              defaultSendingChannel={settings.personalisation.defaultSendingChannel}
            />
        ) : <Dashboard leads={filteredLeads} onSelectLead={handleSelectLead} onLogAction={handleLogActivityAction} onAddInstantActivity={addActivityToLead} defaultSendingChannel={settings.personalisation.defaultSendingChannel} />;
      case View.ProjectDetail:
        return (
            <AddProjectModal
                isOpen={true}
                onClose={handleCloseProjectDetailView}
                onSave={handleSaveProject}
                projectToEdit={editingProject}
            />
        );
      default:
        return <Dashboard leads={filteredLeads} onSelectLead={handleSelectLead} onLogAction={handleLogActivityAction} onAddInstantActivity={addActivityToLead} defaultSendingChannel={settings.personalisation.defaultSendingChannel} />;
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Layout 
        activeView={activeView} 
        onViewChange={setActiveView}
        onSearchChange={setSearchTerm}
        onAddLead={handleOpenAddLeadModal}
        actionCounts={actionCounts}
        currentUser={currentUser}
        onLogout={handleLogout}
        >
        {renderContent()}
      </Layout>
      {/* Removed Modal rendering for LeadDetail and ProjectEdit as they are now pages */}
      {selectedLead && isAddActivityModalOpen && (
        <AddActivityModal
          isOpen={isAddActivityModalOpen}
          onClose={handleCloseAddActivityModal}
          onAddActivity={handleAddActivity}
        />
      )}
      {isAddLeadModalOpen && (
          <AddLeadModal
            isOpen={isAddLeadModalOpen}
            onClose={handleCloseAddLeadModal}
            onAddLead={handleAddLead}
            users={users}
            projects={projects}
          />
      )}
      {isAddProjectModalOpen && (
          <AddProjectModal
            isOpen={isAddProjectModalOpen}
            onClose={handleCloseAddProjectModal}
            onSave={handleSaveProject}
            projectToEdit={null}
          />
      )}
       {isImportModalOpen && (
          <ImportLeadsModal
            isOpen={isImportModalOpen}
            onClose={handleCloseImportModal}
            onImport={handleImportLeads}
            projects={projects}
            existingLeads={leads}
          />
      )}
      {playingAudioUrl && (
          <AudioPlayerModal 
              isOpen={!!playingAudioUrl}
              onClose={() => setPlayingAudioUrl(null)}
              audioUrl={playingAudioUrl}
              title="Call Recording"
          />
      )}
    </div>
  );
};

export default App;
