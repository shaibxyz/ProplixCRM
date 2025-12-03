
import React, { useState, useRef, useEffect } from 'react';
import { KeyIcon, UserCircleIcon, BellIcon, CogIcon, CreditCardIcon, PaintBrushIcon, WhatsAppIcon, MailIcon, ChatBubbleIcon, PlugIcon } from './icons';
import { View, AppSettings, PersonalisationSettings, NotificationSettings, DefaultSendingChannel, IntegrationSettings, UserProfile } from '../types';
import { IntegrationsView } from './IntegrationsForm';
import { Toast } from './Toast';

// --- Sub-Components for Settings Page ---

const SettingsSidebar: React.FC<{ activeSection: string; setActiveSection: (section: string) => void; }> = ({ activeSection, setActiveSection }) => {
    const navItems = [
        { id: 'profile', label: 'Profile', icon: <UserCircleIcon className="h-5 w-5 mr-3" /> },
        { id: 'security', label: 'Security', icon: <KeyIcon className="h-5 w-5 mr-3" /> },
        { type: 'heading', label: 'Settings' },
        { id: 'personalisation', label: 'Personalisation', icon: <CogIcon className="h-5 w-5 mr-3" />, isSubItem: true },
        { id: 'appearance', label: 'Appearance', icon: <PaintBrushIcon className="h-5 w-5 mr-3" />, isSubItem: true },
        { id: 'notifications', label: 'Notifications', icon: <BellIcon className="h-5 w-5 mr-3" />, isSubItem: true },
        { id: 'integrations', label: 'Integrations', icon: <PlugIcon className="h-5 w-5 mr-3" />, isSubItem: true },
        { type: 'divider', key: 'd1' },
        { id: 'subscription', label: 'Subscription', icon: <CreditCardIcon className="h-5 w-5 mr-3" /> },
    ];

    return (
        <aside className="w-full md:w-1/4 lg:w-1/5 flex-shrink-0">
            <nav className="flex flex-row md:flex-col gap-1">
                {navItems.map((item, index) => {
                    if (item.type === 'heading') {
                        return <h5 key={item.label} className="px-3 pt-4 pb-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:block">{item.label}</h5>
                    }
                    if (item.type === 'divider') {
                        return <hr key={item.key} className="my-2 border-gray-200 dark:border-gray-700 hidden md:block" />
                    }
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveSection(item.id!)}
                            className={`w-full flex items-center p-3 text-sm font-medium rounded-md text-left transition-colors ${item.isSubItem ? 'md:pl-6' : ''} ${
                                activeSection === item.id 
                                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' 
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-gray-100'
                            }`}
                        >
                            {item.icon}
                            <span className="truncate">{item.label}</span>
                        </button>
                    )
                })}
            </nav>
        </aside>
    );
};

interface ProfileFormProps {
    initialProfile: UserProfile;
    onSave: (profile: UserProfile) => void;
    onSaveSuccess: (message: string) => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ initialProfile, onSave, onSaveSuccess }) => {
    const [formData, setFormData] = useState<UserProfile>(initialProfile);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setFormData(initialProfile);
    }, [initialProfile]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setImagePreview(result);
                setFormData(prev => ({ ...prev, avatarUrl: result }));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        onSaveSuccess("Profile saved successfully!");
    };

    return (
        <form onSubmit={handleSave} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h4 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">Profile Information</h4>
            
            {/* Profile Photo */}
            <div className="flex items-center gap-4 mb-8">
                <img 
                    src={imagePreview || formData.avatarUrl} 
                    alt="Profile" 
                    className="w-20 h-20 rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-700"
                />
                <div>
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/50 rounded-md border border-indigo-200 dark:border-indigo-800"
                    >
                        Change Photo
                    </button>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoChange} />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">JPG, GIF or PNG. 1MB max.</p>
                </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name <span className="text-red-500">*</span></label>
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"/>
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</label>
                    <div className="relative mt-1">
                        <input type="email" id="email" name="email" value={formData.email} onChange={handleInputChange} className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 pr-10"/>
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-green-500">
                            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                        </span>
                    </div>
                </div>
                <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone Number <span className="text-red-500">*</span></label>
                     <div className="flex mt-1">
                        <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleInputChange} required className="flex-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
                    </div>
                </div>
                <div>
                    <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 dark:text-gray-300">WhatsApp Number <span className="text-red-500">*</span></label>
                    <div className="flex mt-1">
                        <input type="tel" name="whatsapp" id="whatsapp" value={formData.whatsapp} onChange={handleInputChange} required className="flex-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
                    </div>
                </div>
                 <div>
                    <label htmlFor="company" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Company Name</label>
                    <input type="text" id="company" name="company" value={formData.company} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"/>
                </div>
                 <div>
                    <label htmlFor="country" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Country <span className="text-red-500">*</span></label>
                    <select id="country" name="country" value={formData.country} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
                        <option>India</option>
                        <option>United States</option>
                        <option>United Kingdom</option>
                    </select>
                </div>
            </div>

            <div className="text-right mt-8 border-t dark:border-gray-700 pt-5">
                <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-sm font-semibold text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700">Save Changes</button>
            </div>
        </form>
    );
};

const SecurityForm: React.FC<{ onSaveSuccess: (message: string) => void }> = ({ onSaveSuccess }) => {
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };
    const handleSavePassword = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Changing password with data:", passwordData);
        onSaveSuccess("Password updated successfully!");
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    };
    return (
        <form onSubmit={handleSavePassword} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h4 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">Change Password</h4>
            <div className="space-y-4">
                <div>
                    <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Password</label>
                    <input type="password" id="currentPassword" name="currentPassword" value={passwordData.currentPassword} onChange={handlePasswordInputChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"/>
                </div>
                <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Password</label>
                    <input type="password" id="newPassword" name="newPassword" value={passwordData.newPassword} onChange={handlePasswordInputChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"/>
                </div>
                <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm New Password</label>
                    <input type="password" id="confirmPassword" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordInputChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"/>
                </div>
            </div>
             <div className="text-right mt-8 border-t dark:border-gray-700 pt-5">
                <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-sm font-semibold text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700">Update Password</button>
            </div>
        </form>
    );
};

const AppearanceSettings: React.FC<{ theme: 'light' | 'dark'; onThemeChange: () => void; }> = ({ theme, onThemeChange }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h4 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">Appearance</h4>
        <div className="flex items-center justify-between">
            <div>
                <span className="text-gray-700 dark:text-gray-200 font-medium">Dark Mode</span>
                <p className="text-sm text-gray-500 dark:text-gray-400">Toggles the interface between light and dark themes.</p>
            </div>
            <button
                onClick={onThemeChange}
                className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 ${theme === 'dark' ? 'bg-indigo-600' : 'bg-gray-200'}`}
                aria-label="Toggle Dark Mode"
            >
                <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
        </div>
    </div>
);

const RadioGroup: React.FC<{
    title: string;
    description: string;
    options: { value: string; label: string; icon?: React.ReactNode; }[];
    name: string;
    selectedValue: string;
    onChange: (value: string) => void;
}> = ({ title, description, options, name, selectedValue, onChange }) => (
    <div>
        <h5 className="font-semibold text-gray-800 dark:text-gray-100">{title}</h5>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>
        <div className="mt-4 space-y-3">
            {options.map(option => (
                <label key={option.value} className={`flex items-center p-3 border rounded-md cursor-pointer transition-all ${selectedValue === option.value ? 'bg-indigo-50 border-indigo-300 dark:bg-indigo-900/50 dark:border-indigo-700' : 'dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>
                    <input 
                        type="radio" 
                        name={name} 
                        value={option.value} 
                        checked={selectedValue === option.value}
                        onChange={() => onChange(option.value)}
                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                    />
                    <span className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-300">{option.label}</span>
                    {option.icon && <span className="ml-auto text-gray-500 dark:text-gray-400">{option.icon}</span>}
                </label>
            ))}
        </div>
    </div>
);


interface PersonalisationFormProps {
  initialSettings: PersonalisationSettings;
  onSave: (newSettings: PersonalisationSettings) => void;
  onSaveSuccess: (message: string) => void;
}
const PersonalisationForm: React.FC<PersonalisationFormProps> = ({ initialSettings, onSave, onSaveSuccess }) => {
    const [settings, setSettings] = useState(initialSettings);
    
    useEffect(() => {
        setSettings(initialSettings);
    }, [initialSettings]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(settings);
        onSaveSuccess("Personalisation settings saved!");
    };
    
    return (
        <form onSubmit={handleSave} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
             <h4 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">Personalisation</h4>
             <div className="space-y-8">
                <RadioGroup
                    title="Default Display Name"
                    name="displayName"
                    description="If a client's Display Name is empty, use this instead:"
                    options={[
                        { value: 'full_name', label: 'Full Client Name' },
                        { value: 'first_word', label: 'First word of Client Name' },
                    ]}
                    selectedValue={settings.displayName}
                    onChange={(value) => setSettings(s => ({ ...s, displayName: value as 'full_name' | 'first_word' }))}
                />
                 <RadioGroup
                    title="Default Sending Channel"
                    name="sendingChannel"
                    description="When sending content to a client, use this as the default channel:"
                    options={[
                        { value: 'whatsapp', label: 'WhatsApp', icon: <WhatsAppIcon/> },
                        { value: 'sms', label: 'SMS', icon: <ChatBubbleIcon/> },
                        { value: 'email', label: 'Email', icon: <MailIcon/> },
                    ]}
                    selectedValue={settings.defaultSendingChannel}
                    onChange={(value) => setSettings(s => ({ ...s, defaultSendingChannel: value as DefaultSendingChannel }))}
                />
                 <RadioGroup
                    title="Default View on Login"
                    name="defaultView"
                    description="Whenever I open the CRM, show this tab first:"
                    options={[
                        { value: View.Dashboard, label: 'Dashboard' },
                        { value: View.Leads, label: 'Leads List' },
                        { value: View.Actions, label: 'Actions View' },
                    ]}
                    selectedValue={settings.defaultView}
                    onChange={(value) => setSettings(s => ({...s, defaultView: value as View}))}
                />
             </div>
             <div className="text-right mt-8 border-t dark:border-gray-700 pt-5">
                <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-sm font-semibold text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700">Save Changes</button>
            </div>
        </form>
    );
};

const ToggleSwitch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; label: string; description: string; }> = ({ checked, onChange, label, description }) => (
    <div className="flex items-center justify-between py-4 px-4">
        <div>
            <span className="text-gray-700 dark:text-gray-200 font-medium">{label}</span>
            <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 ${checked ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'}`}
        >
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    </div>
);

interface NotificationsFormProps {
  initialSettings: NotificationSettings;
  onSave: (newSettings: NotificationSettings) => void;
  onSaveSuccess: (message: string) => void;
}

const NotificationsForm: React.FC<NotificationsFormProps> = ({ initialSettings, onSave, onSaveSuccess }) => {
    const [settings, setSettings] = useState(initialSettings);
    
    useEffect(() => {
        setSettings(initialSettings);
    }, [initialSettings]);
    
    const handleToggle = <C extends keyof NotificationSettings>(
        category: C, 
        key: keyof NotificationSettings[C], 
        value: boolean
    ) => {
        setSettings(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [key]: value
            }
        }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(settings);
        onSaveSuccess("Notification settings saved!");
    };

    return (
        <form onSubmit={handleSave} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h4 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">Notifications</h4>
            
            <div className="space-y-8">
                <div>
                    <h5 className="font-semibold text-gray-800 dark:text-gray-100">Email Notifications</h5>
                    <div className="mt-2 divide-y divide-gray-200 dark:divide-gray-700 rounded-lg border border-gray-200 dark:border-gray-700">
                        <ToggleSwitch 
                            label="Follow-up Reminders"
                            description="Get an email when a scheduled action is due."
                            checked={settings.email.followUpReminders}
                            onChange={(value) => handleToggle('email', 'followUpReminders', value)}
                        />
                         <ToggleSwitch 
                            label="New Lead Assigned"
                            description="Get an email when a new lead is assigned to you."
                            checked={settings.email.newLeadAssigned}
                            onChange={(value) => handleToggle('email', 'newLeadAssigned', value)}
                        />
                    </div>
                </div>
                 <div>
                    <h5 className="font-semibold text-gray-800 dark:text-gray-100">In-App Alerts</h5>
                    <div className="mt-2 divide-y divide-gray-200 dark:divide-gray-700 rounded-lg border border-gray-200 dark:border-gray-700">
                         <ToggleSwitch 
                            label="Overdue Action Alerts"
                            description="Show an alert for overdue actions in the dashboard."
                            checked={settings.inApp.overdueAlerts}
                            onChange={(value) => handleToggle('inApp', 'overdueAlerts', value)}
                        />
                         <ToggleSwitch 
                            label="New Lead Alerts"
                            description="Show an alert when a new lead is added."
                            checked={settings.inApp.newLeadAlerts}
                            onChange={(value) => handleToggle('inApp', 'newLeadAlerts', value)}
                        />
                    </div>
                </div>
            </div>

            <div className="text-right mt-8 border-t dark:border-gray-700 pt-5">
                <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-sm font-semibold text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700">Save Changes</button>
            </div>
        </form>
    );
};


// FIX: Changed icon prop type to React.ElementType to allow rendering as a component.
const PlaceholderSection: React.FC<{ title: string; icon: React.ElementType }> = ({ title, icon: Icon }) => (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md flex flex-col items-center justify-center text-center">
        <div className="text-indigo-300 dark:text-indigo-400 mb-4"><Icon className="w-16 h-16" /></div>
        <h4 className="text-xl font-semibold text-gray-800 dark:text-gray-100">{title}</h4>
        <p className="text-gray-500 dark:text-gray-400 mt-2">This section is a placeholder. Functionality for {title.toLowerCase()} will be added in a future update.</p>
    </div>
);


// --- Main Settings Component ---

interface SettingsProps {
  theme: 'light' | 'dark';
  onThemeChange: () => void;
  settings: AppSettings;
  onSettingsChange: (newSettings: AppSettings) => void;
  currentUser?: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onImport: () => void;
  onExport: (format: 'csv' | 'excel' | 'pdf') => void;
}

export const Settings: React.FC<SettingsProps> = ({ theme, onThemeChange, settings, onSettingsChange, currentUser, onUpdateProfile, onImport, onExport }) => {
    const [activeSection, setActiveSection] = useState('profile');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
    };
    
    const handleSavePersonalisation = (newPersonalisationSettings: PersonalisationSettings) => {
        onSettingsChange({ ...settings, personalisation: newPersonalisationSettings });
    };

    const handleSaveNotifications = (newNotificationSettings: NotificationSettings) => {
        onSettingsChange({ ...settings, notifications: newNotificationSettings });
    };
    
    const handleSaveIntegrations = (newIntegrationSettings: IntegrationSettings) => {
        onSettingsChange({ ...settings, integrations: newIntegrationSettings });
    };

    // Default profile data if none provided (fallback)
    const defaultProfile: UserProfile = {
        name: '', email: '', avatarUrl: '', phone: '', whatsapp: '', company: '', country: 'India'
    };

    const renderSection = () => {
        switch(activeSection) {
            case 'profile':
                return <ProfileForm initialProfile={currentUser || defaultProfile} onSave={onUpdateProfile} onSaveSuccess={showToast} />;
            case 'security':
                return <SecurityForm onSaveSuccess={showToast} />;
            case 'personalisation':
                return <PersonalisationForm initialSettings={settings.personalisation} onSave={handleSavePersonalisation} onSaveSuccess={showToast} />;
            case 'appearance':
                return <AppearanceSettings theme={theme} onThemeChange={onThemeChange} />;
            case 'notifications':
                 return <NotificationsForm initialSettings={settings.notifications} onSave={handleSaveNotifications} onSaveSuccess={showToast}/>;
            case 'integrations':
                 return (
                     <IntegrationsView 
                        initialSettings={settings.integrations} 
                        onSave={handleSaveIntegrations} 
                        onSaveSuccess={showToast}
                        onImport={onImport}
                        onExport={onExport}
                     />
                 );
            case 'subscription':
                 return <PlaceholderSection title="Subscription" icon={CreditCardIcon} />;
            default:
                return <ProfileForm initialProfile={currentUser || defaultProfile} onSave={onUpdateProfile} onSaveSuccess={showToast} />;
        }
    };

    return (
        <div>
            <h3 className="text-3xl font-medium text-gray-700 dark:text-gray-200 mb-6">Account Settings</h3>
            
            <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
                <SettingsSidebar activeSection={activeSection} setActiveSection={setActiveSection} />
                <div className="flex-grow">
                    {renderSection()}
                </div>
            </div>

            {toast && (
                <Toast 
                    message={toast.message} 
                    type={toast.type} 
                    onClose={() => setToast(null)} 
                />
            )}
        </div>
    );
};
