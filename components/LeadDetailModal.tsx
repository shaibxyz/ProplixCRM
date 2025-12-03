
import React, { useState, useEffect, useRef } from 'react';
import { Lead, Activity, ActivityType, LeadStatus, LeadTemperature, Project, DefaultSendingChannel } from '../types';
import { XIcon, PhoneIcon, MailIcon, WhatsAppIcon, PlusIcon, UserCircleIcon, BriefcaseIcon, CashIcon, ClockIcon, CallIcon, NoteIcon, MeetingIcon, PlayIcon, PencilIcon, ExternalLinkIcon, CheckIcon, CalendarIcon, FireIcon, SunIcon, SnowflakeIcon, LocationMarkerIcon, ChevronDownIcon, CogIcon, PaperClipIcon, DownloadIcon, ChevronRightIcon } from './icons';
import { isValidPhoneNumber } from 'libphonenumber-js';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { MobileLeadActions } from './MobileLeadActions';
import { ActionScheduler } from './ActionScheduler';
import { BottomSheet } from './BottomSheet';

// Although named "Modal" historically, this is now a full-page view component.
interface LeadDetailModalProps {
  lead: Lead;
  isOpen: boolean; // Kept for compatibility but not strictly needed for full page
  onClose: () => void; // Now acts as "Back"
  onAddActivity: () => void;
  onUpdateLead: (leadId: string, updatedData: Partial<Lead>) => void;
  onUpdateActivity: (leadId: string, updatedActivity: Activity) => void;
  onLogAction: (activityId: string, action: string) => Promise<void>;
  onPlayAudio: (url: string) => void;
  onAddInstantActivity: (leadId: string, activityType: ActivityType, details: string) => void;
  onScheduleAction: (leadId: string, actionData: { followUpAt: string | null; actionType?: ActivityType; notes?: string }) => void;
  onMarkDone: (leadId: string, nextFollowUp: { date?: string, type?: ActivityType, notes?: string } | null) => void;
  onFileUpload: (leadId: string, file: File) => void;
  projects: Project[];
  defaultSendingChannel: DefaultSendingChannel;
}

const activityIconMap: Record<string, React.ReactNode> = {
  [ActivityType.Call]: <CallIcon className="h-5 w-5 text-blue-500" />,
  [ActivityType.WhatsApp]: <WhatsAppIcon className="h-5 w-5 text-green-500" />,
  [ActivityType.SMS]: <MailIcon className="h-5 w-5 text-yellow-500" />,
  [ActivityType.Email]: <MailIcon className="h-5 w-5 text-red-500" />,
  [ActivityType.Note]: <NoteIcon className="h-5 w-5 text-gray-500" />,
  [ActivityType.Meeting]: <MeetingIcon className="h-5 w-5 text-purple-500" />,
  [ActivityType.SiteVisit]: <LocationMarkerIcon className="h-5 w-5 text-cyan-500" />,
  [ActivityType.OfficeVisit]: <BriefcaseIcon className="h-5 w-5 text-teal-500" />,
  [ActivityType.FollowUpScheduled]: <CalendarIcon className="h-5 w-5 text-indigo-500" />,
  [ActivityType.FollowUpCleared]: <CalendarIcon className="h-5 w-5 text-gray-400" />,
  [ActivityType.System]: <CogIcon className="h-5 w-5 text-gray-600" />,
  [ActivityType.File]: <PaperClipIcon className="h-5 w-5 text-orange-500" />,
  [ActivityType.ActionCompleted]: <CheckIcon className="h-5 w-5 text-green-600" />,
};

const activityTitleMap: Record<string, string> = {
  [ActivityType.Call]: 'Call Logged',
  [ActivityType.WhatsApp]: 'WhatsApp Message',
  [ActivityType.SMS]: 'SMS Sent',
  [ActivityType.Email]: 'Email Sent',
  [ActivityType.Note]: 'Note Added',
  [ActivityType.Meeting]: 'Meeting Scheduled',
  [ActivityType.SiteVisit]: 'Site Visit Logged',
  [ActivityType.OfficeVisit]: 'Office Visit Logged',
  [ActivityType.FollowUpScheduled]: 'Action Scheduled',
  [ActivityType.FollowUpCleared]: 'Action Cleared',
  [ActivityType.System]: 'System Event',
  [ActivityType.File]: 'File Uploaded',
  [ActivityType.ActionCompleted]: 'Action Completed',
};

const temperatureConfig: Record<LeadTemperature, { icon: React.ElementType; badge: string; text: string; }> = {
    [LeadTemperature.Hot]: { icon: FireIcon, badge: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200', text: 'text-red-600' },
    [LeadTemperature.Warm]: { icon: SunIcon, badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200', text: 'text-orange-600' },
    [LeadTemperature.Cold]: { icon: SnowflakeIcon, badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200', text: 'text-blue-600' },
};

interface FormData extends Omit<Lead, 'project'> {
    projectId: string;
}

interface FormErrors {
    name?: string;
    phone?: string;
}

const isOverdue = (dateString: string) => new Date(dateString) < new Date();


export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({ lead, isOpen, onClose, onAddActivity, onUpdateLead, onUpdateActivity, onLogAction, onPlayAudio, onAddInstantActivity, onScheduleAction, onMarkDone, onFileUpload, projects, defaultSendingChannel }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<FormData>({ ...lead, projectId: lead.project.id });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSchedulingAction, setIsSchedulingAction] = useState(false);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [isTempDropdownOpen, setIsTempDropdownOpen] = useState(false);
  const [isCompletionMenuOpen, setIsCompletionMenuOpen] = useState(false);
  
  const statusDropdownRef = useRef<HTMLDivElement>(null);
  const tempDropdownRef = useRef<HTMLDivElement>(null);
  const completionMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const statusColorMap: Record<LeadStatus, { bg: string, text: string }> = {
    [LeadStatus.New]: { bg: 'bg-blue-100 dark:bg-blue-900/50', text: 'text-blue-800 dark:text-blue-200' },
    [LeadStatus.Contacted]: { bg: 'bg-yellow-100 dark:bg-yellow-900/50', text: 'text-yellow-800 dark:text-yellow-200' },
    [LeadStatus.Interested]: { bg: 'bg-purple-100 dark:bg-purple-900/50', text: 'text-purple-800 dark:text-purple-200' },
    [LeadStatus.Hot]: { bg: 'bg-red-100 dark:bg-red-900/50', text: 'text-red-800 dark:text-red-200' },
    [LeadStatus.Converted]: { bg: 'bg-green-100 dark:bg-green-900/50', text: 'text-green-800 dark:text-green-200' },
    [LeadStatus.Lost]: { bg: 'bg-gray-200 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200' },
  };

  useEffect(() => {
    setFormData({ ...lead, projectId: lead.project.id });
    setIsEditing(false);
    setIsSchedulingAction(false);
    setIsStatusDropdownOpen(false);
    setIsTempDropdownOpen(false);
    setIsCompletionMenuOpen(false);
  }, [lead]);
  
  useEffect(() => {
      if (!isEditing) return;
      const newErrors: FormErrors = {};
      if (!formData.name.trim()) newErrors.name = "Name is required.";
      if (!formData.phone.trim()) {
          newErrors.phone = "Phone number is required.";
      } else if (!isValidPhoneNumber(formData.phone, 'IN')) {
          newErrors.phone = "Invalid phone number for India.";
      }
      setErrors(newErrors);
  }, [formData, isEditing]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target as Node)) {
        setIsStatusDropdownOpen(false);
      }
      if (tempDropdownRef.current && !tempDropdownRef.current.contains(event.target as Node)) {
        setIsTempDropdownOpen(false);
      }
      if (completionMenuRef.current && !completionMenuRef.current.contains(event.target as Node)) {
        setIsCompletionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  
  const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount).replace('₹', '₹ ');
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          onFileUpload(lead.id, e.target.files[0]);
      }
  };

  const handleCall = async () => {
    await onLogAction(lead.id, 'open_call_dialer');
    onAddInstantActivity(lead.id, ActivityType.Call, 'Call initiated from CRM.');
    if (lead.phone) window.open(`tel:${lead.phone}`);
  };
  const handleWhatsApp = async () => {
    await onLogAction(lead.id, 'open_whatsapp');
    onAddInstantActivity(lead.id, ActivityType.WhatsApp, 'WhatsApp chat opened from CRM.');
    if (lead.phone_e164) {
         const isMobileDevice = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
         const url = isMobileDevice ? `whatsapp://send?phone=${lead.phone_e164.replace('+', '')}` : `https://web.whatsapp.com/send?phone=${lead.phone_e164.replace('+', '')}`;
         window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleQuickSchedule = (days: number) => {
      const date = new Date();
      date.setDate(date.getDate() + days);
      date.setHours(9, 30, 0, 0);
      onMarkDone(lead.id, { date: date.toISOString(), type: ActivityType.Call, notes: 'Follow up after completion' });
      setIsCompletionMenuOpen(false);
  };
  
  const handleMarkDoneNoFollowUp = () => {
      onMarkDone(lead.id, null);
      setIsCompletionMenuOpen(false);
  };

  const handleSave = () => {
    if (errors.name || errors.phone) return; 
    const { projectId, ...data } = formData;
    const project = projects.find(p => p.id === projectId);
    if (project) {
        onUpdateLead(lead.id, { ...data, project });
    } else {
        onUpdateLead(lead.id, { ...data });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
      setFormData({ ...lead, projectId: lead.project.id });
      setIsEditing(false);
      setErrors({});
  };


  // Profile Section UI
  const renderProfileSection = () => {
    if (isEditing) {
       return (
         <div className="p-6 border-b dark:border-gray-700 bg-white dark:bg-gray-800">
             <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Edit Client Details</h3>
             <div className="grid grid-cols-2 gap-y-4 gap-x-4 text-sm">
                <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">Full Name *</label>
                    <input type="text" name="name" value={formData.name} onChange={(e) => setFormData(p => ({...p, name: e.target.value}))} className={`mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${errors.name ? 'border-red-500' : ''}`}/>
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">Phone Number *</label>
                    <input type="text" name="phone" value={formData.phone} onChange={(e) => setFormData(p => ({...p, phone: e.target.value}))} className={`mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${errors.phone ? 'border-red-500' : ''}`}/>
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>
                 <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">Email</label>
                    <input type="email" name="email" value={formData.email} onChange={(e) => setFormData(p => ({...p, email: e.target.value}))} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"/>
                </div>
                <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">Project</label>
                     <select name="projectId" value={formData.projectId} onChange={(e) => setFormData(p => ({...p, projectId: e.target.value}))} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
                <div className="col-span-2 grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">Min Budget</label>
                        <input type="number" name="budgetMin" value={formData.budgetMin} onChange={(e) => setFormData(p => ({...p, budgetMin: Number(e.target.value)}))} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"/>
                     </div>
                     <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">Max Budget</label>
                        <input type="number" name="budgetMax" value={formData.budgetMax} onChange={(e) => setFormData(p => ({...p, budgetMax: Number(e.target.value)}))} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"/>
                     </div>
                </div>
                <div className="col-span-2">
                     <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">Property Interest</label>
                     <input type="text" name="propertyInterest" value={formData.propertyInterest} onChange={(e) => setFormData(p => ({...p, propertyInterest: e.target.value}))} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"/>
                </div>
             </div>
         </div>
       );
    }

    return (
        <div className="p-6">
            <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Client Details</h3>
                </div>
                
                <div className="space-y-3">
                    <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <PhoneIcon className="h-5 w-5 mr-3 text-gray-400"/>
                        <span>{lead.phone}</span>
                    </div>
                    <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <MailIcon className="h-5 w-5 mr-3 text-gray-400"/>
                        <span>{lead.email || 'No email provided'}</span>
                    </div>
                    <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <BriefcaseIcon className="h-5 w-5 mr-3 text-gray-400"/>
                        <span>Project: <span className="font-semibold">{lead.project.name}</span></span>
                    </div>
                    <div className="flex items-center text-gray-700 dark:text-gray-300">
                         <CashIcon className="h-5 w-5 mr-3 text-gray-400"/>
                         <span>{formatCurrency(lead.budgetMin)} - {formatCurrency(lead.budgetMax)} ({lead.propertyInterest})</span>
                    </div>

                    <div className="flex items-center text-gray-700 dark:text-gray-300 pt-2 mt-2 border-t dark:border-gray-700">
                        <CalendarIcon className="h-5 w-5 mr-3 text-gray-400"/>
                        <div className="flex-1">
                            <span className="text-gray-500 dark:text-gray-400 mr-1">Follow-up:</span>
                            <span className={`font-medium ${lead.followUpAt && isOverdue(lead.followUpAt) ? 'text-red-600' : 'text-gray-900 dark:text-gray-100'}`}>
                                {lead.followUpAt ? new Date(lead.followUpAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Not scheduled'}
                            </span>
                        </div>
                        <button 
                            onClick={() => setIsSchedulingAction(true)} 
                            className="ml-2 px-2 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded text-xs font-medium text-gray-700 dark:text-gray-300 transition-colors"
                        >
                            {lead.followUpAt ? 'Edit' : 'Set'}
                        </button>
                    </div>
                </div>

                <div className="pt-4 border-t dark:border-gray-700">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Lead Status</h4>
                    <div className="flex space-x-2">
                         {/* Status Dropdown Trigger */}
                         <div className="relative" ref={statusDropdownRef}>
                            <button
                                onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                                className={`flex items-center text-xs font-semibold rounded-full px-3 py-1 border-transparent focus:outline-none ${statusColorMap[lead.status].bg} ${statusColorMap[lead.status].text}`}
                            >
                                {lead.status} <ChevronDownIcon className="h-3 w-3 ml-1"/>
                            </button>
                            {isStatusDropdownOpen && (
                                <div className="absolute left-0 mt-2 w-40 bg-white dark:bg-gray-700 rounded-md shadow-lg z-20 border dark:border-gray-600">
                                    {Object.values(LeadStatus).map(s => (
                                        <button key={s} onClick={() => { onUpdateLead(lead.id, { status: s }); setIsStatusDropdownOpen(false); }} className="block w-full text-left px-4 py-2 text-xs hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200">{s}</button>
                                    ))}
                                </div>
                            )}
                        </div>
                        {/* Temp Dropdown Trigger */}
                        <div className="relative" ref={tempDropdownRef}>
                            <button
                                onClick={() => setIsTempDropdownOpen(!isTempDropdownOpen)}
                                className={`flex items-center text-xs font-semibold rounded-full px-3 py-1 border-transparent focus:outline-none ${lead.temperature ? temperatureConfig[lead.temperature].badge : 'bg-gray-100 text-gray-600'}`}
                            >
                                {lead.temperature ? (
                                    <>{React.createElement(temperatureConfig[lead.temperature].icon, { className: 'h-3 w-3 mr-1' })} {lead.temperature}</>
                                ) : 'Set Temp'} <ChevronDownIcon className="h-3 w-3 ml-1"/>
                            </button>
                            {isTempDropdownOpen && (
                                <div className="absolute left-0 mt-2 w-40 bg-white dark:bg-gray-700 rounded-md shadow-lg z-20 border dark:border-gray-600">
                                    {Object.values(LeadTemperature).map(t => (
                                        <button key={t} onClick={() => { onUpdateLead(lead.id, { temperature: t }); setIsTempDropdownOpen(false); }} className="block w-full text-left px-4 py-2 text-xs hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200">{t}</button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
  };

  // Actions Column
  const renderActionsColumn = () => (
      <div className="p-6 h-full flex flex-col">
           {/* Quick Actions Bar */}
           <div className="flex flex-wrap gap-2 mb-6">
                <button onClick={handleCall} className="flex-1 min-w-[80px] flex flex-col items-center justify-center p-3 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <CallIcon className="h-5 w-5 text-blue-500 mb-1"/>
                    <span className="text-xs font-medium dark:text-gray-300">Call</span>
                </button>
                <button onClick={handleWhatsApp} className="flex-1 min-w-[80px] flex flex-col items-center justify-center p-3 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <WhatsAppIcon className="h-5 w-5 text-green-500 mb-1"/>
                    <span className="text-xs font-medium dark:text-gray-300">WhatsApp</span>
                </button>
                <button onClick={() => fileInputRef.current?.click()} className="flex-1 min-w-[80px] flex flex-col items-center justify-center p-3 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <PaperClipIcon className="h-5 w-5 text-orange-500 mb-1"/>
                    <span className="text-xs font-medium dark:text-gray-300">Upload</span>
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
                </button>
                <button onClick={onAddActivity} className="flex-1 min-w-[80px] flex flex-col items-center justify-center p-3 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <PlusIcon className="h-5 w-5 text-indigo-500 mb-1"/>
                    <span className="text-xs font-medium dark:text-gray-300">Add Note</span>
                </button>
           </div>

           {/* Next Action Banner */}
           <div className={`flex items-center p-4 rounded-lg mb-6 relative ${lead.followUpAt ? (isOverdue(lead.followUpAt) ? 'bg-red-50 border border-red-100 dark:bg-red-900/30 dark:border-red-900/50' : 'bg-indigo-50 border border-indigo-100 dark:bg-indigo-900/30 dark:border-indigo-900/50') : 'bg-gray-100 dark:bg-gray-800 border dark:border-gray-700'}`}>
               <div className={`p-2 rounded-full mr-4 ${lead.followUpAt ? 'bg-white dark:bg-gray-800 shadow-sm' : 'bg-gray-200 dark:bg-gray-700'}`}>
                   <CalendarIcon className={`h-6 w-6 ${lead.followUpAt ? (isOverdue(lead.followUpAt) ? 'text-red-600' : 'text-indigo-600') : 'text-gray-400'}`} />
               </div>
               <div className="flex-grow">
                   {lead.followUpAt ? (
                       <>
                           <span className={`font-bold block ${isOverdue(lead.followUpAt) ? 'text-red-800 dark:text-red-200' : 'text-indigo-800 dark:text-indigo-200'}`}>
                               {isOverdue(lead.followUpAt) ? 'Action Overdue' : 'Next Action Due'}
                           </span>
                           <span className="text-sm text-gray-600 dark:text-gray-300">
                               {new Date(lead.followUpAt).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}
                           </span>
                       </>
                   ) : (
                       <span className="font-medium text-gray-600 dark:text-gray-300">No action scheduled.</span>
                   )}
               </div>
               
               {lead.followUpAt ? (
                   <div className="relative" ref={completionMenuRef}>
                       <button onClick={() => setIsCompletionMenuOpen(!isCompletionMenuOpen)} className="flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200">
                           <CheckIcon className="h-4 w-4 mr-2 text-green-600"/>
                           Mark Done
                       </button>
                       {isCompletionMenuOpen && (
                           <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-700 rounded-md shadow-xl z-30 border dark:border-gray-600 ring-1 ring-black ring-opacity-5">
                               <div className="py-1">
                                   <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Next Step?</div>
                                   <button onClick={handleMarkDoneNoFollowUp} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">Done (No Follow-up)</button>
                                   <button onClick={() => handleQuickSchedule(3)} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">Done & Call in 3 Days</button>
                                   <button onClick={() => handleQuickSchedule(7)} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">Done & Call in 1 Week</button>
                                   <button onClick={() => { setIsSchedulingAction(true); setIsCompletionMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-600 font-medium">Done & Custom...</button>
                               </div>
                           </div>
                       )}
                   </div>
               ) : (
                   <button onClick={() => setIsSchedulingAction(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700 text-sm font-medium">
                       Schedule
                   </button>
               )}
           </div>
           
           {/* Timeline */}
           <div className="flex-grow overflow-y-auto">
               <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">Activity Timeline</h3>
               <div className="flow-root">
                   <ul className="-mb-8">
                       {lead.activities.map((activity, index) => (
                           <li key={activity.id}>
                               <div className="relative pb-8">
                                   {index !== lead.activities.length - 1 ? (
                                       <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-700" aria-hidden="true"></span>
                                   ) : null}
                                   <div className="relative flex space-x-3">
                                       <div>
                                           <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white dark:ring-gray-800 ${activity.type === ActivityType.System ? 'bg-gray-200 dark:bg-gray-600' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                               {activityIconMap[activity.type] || <NoteIcon className="h-5 w-5 text-gray-500" />}
                                           </span>
                                       </div>
                                       <div className="min-w-0 flex-1 pt-1.5">
                                           <div className="text-sm text-gray-500 dark:text-gray-400">
                                               <span className="font-medium text-gray-900 dark:text-gray-100">{activityTitleMap[activity.type]}</span>
                                               <span className="mx-1">&middot;</span>
                                               <span>{new Date(activity.timestamp).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                           </div>
                                           <div className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                                               <p>{activity.details}</p>
                                               {/* File Attachment UI */}
                                               {activity.type === ActivityType.File && activity.fileUrl && (
                                                   <div className="mt-2 flex items-center p-2 border dark:border-gray-700 rounded bg-gray-50 dark:bg-gray-900/50 w-fit">
                                                       <PaperClipIcon className="h-4 w-4 text-gray-500 mr-2"/>
                                                       <span className="text-indigo-600 underline cursor-pointer">{activity.fileName || 'Attachment'}</span>
                                                   </div>
                                               )}
                                           </div>
                                       </div>
                                   </div>
                               </div>
                           </li>
                       ))}
                   </ul>
               </div>
           </div>
      </div>
  );

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-800 shadow-md rounded-lg animate-fade-in">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700 bg-white dark:bg-gray-800 sticky top-0 z-10">
            <div className="flex items-center">
                 <button onClick={onClose} className="mr-4 p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 flex items-center text-sm font-medium">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back
                 </button>
                 {!isEditing && (
                    <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold text-lg mr-3">
                        {lead.name.charAt(0)}
                    </div>
                 )}
                 <div>
                     <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{isEditing ? `Edit ${lead.name}` : lead.name}</h2>
                     {!isEditing && <p className="text-xs text-gray-500 dark:text-gray-400">Added {new Date().toLocaleDateString()}</p>}
                 </div>
            </div>
            <div className="flex items-center space-x-3">
                {isEditing ? (
                    <>
                        <button onClick={handleCancel} className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 shadow-sm">Save</button>
                    </>
                ) : (
                    <button onClick={() => setIsEditing(true)} className="flex items-center px-3 py-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-md border border-indigo-200 dark:border-indigo-800">
                        <PencilIcon className="h-4 w-4 mr-1.5"/> Edit
                    </button>
                )}
            </div>
        </div>

        {/* Body: 2 Columns on Desktop */}
        <div className="flex flex-col md:flex-row flex-grow overflow-hidden bg-gray-50 dark:bg-gray-900">
            {/* Left Column: Info */}
            <div className="w-full md:w-1/3 h-full overflow-y-auto border-r dark:border-gray-700 bg-white dark:bg-gray-800">
                {renderProfileSection()}
            </div>

            {/* Right Column: Activity & Actions */}
            <div className="w-full md:w-2/3 h-full overflow-y-auto bg-white dark:bg-gray-800">
                {renderActionsColumn()}
            </div>
        </div>

        {/* Mobile Actions Bar */}
        {isMobile && !isEditing && (
             <MobileLeadActions
                lead={lead}
                onCall={handleCall}
                onWhatsApp={handleWhatsApp}
                onAddActivity={onAddActivity}
                onEdit={() => setIsEditing(true)}
                onUpdateLead={onUpdateLead}
                onScheduleAction={onScheduleAction}
                defaultSendingChannel={defaultSendingChannel}
            />
        )}

        {/* Scheduler Modal */}
        {(isSchedulingAction || (isCompletionMenuOpen && isMobile)) && ( // Reuse scheduler for 'Custom' done action
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-20">
                 {isMobile ? (
                    <BottomSheet isOpen={isSchedulingAction} onClose={() => setIsSchedulingAction(false)} title="Schedule Action">
                         <ActionScheduler 
                            lead={lead}
                            onSave={(data) => { 
                                if (isCompletionMenuOpen) {
                                    // If coming from "Mark Done -> Custom", we complete then schedule
                                    onMarkDone(lead.id, { date: data.followUpAt, type: data.actionType, notes: data.notes });
                                    setIsCompletionMenuOpen(false);
                                } else {
                                    onScheduleAction(lead.id, data);
                                }
                                setIsSchedulingAction(false); 
                            }}
                            onClear={() => { onScheduleAction(lead.id, { followUpAt: null }); setIsSchedulingAction(false); }}
                            onClose={() => setIsSchedulingAction(false)}
                        />
                    </BottomSheet>
                 ) : (
                     <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between mb-4">
                            <h3 className="font-bold text-lg dark:text-gray-100">{isCompletionMenuOpen ? "Complete & Schedule Next" : "Schedule Action"}</h3>
                            <button onClick={() => setIsSchedulingAction(false)}><XIcon/></button>
                        </div>
                        <ActionScheduler 
                            lead={lead}
                            onSave={(data) => { 
                                if (isCompletionMenuOpen) {
                                    onMarkDone(lead.id, { date: data.followUpAt, type: data.actionType, notes: data.notes });
                                    setIsCompletionMenuOpen(false);
                                } else {
                                    onScheduleAction(lead.id, data);
                                }
                                setIsSchedulingAction(false); 
                            }}
                            onClear={() => { onScheduleAction(lead.id, { followUpAt: null }); setIsSchedulingAction(false); }}
                            onClose={() => setIsSchedulingAction(false)}
                        />
                     </div>
                 )}
            </div>
        )}
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};
