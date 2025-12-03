
export enum LeadStatus {
  New = 'New',
  Contacted = 'Contacted',
  Interested = 'Interested',
  Hot = 'Hot',
  Converted = 'Converted',
  Lost = 'Lost',
}

export enum ActivityType {
  Call = 'call',
  WhatsApp = 'whatsapp',
  SMS = 'sms',
  Email = 'email',
  Note = 'note',
  Meeting = 'meeting',
  SiteVisit = 'site-visit',
  OfficeVisit = 'office-visit',
  FollowUpScheduled = 'follow-up-scheduled',
  FollowUpCleared = 'follow-up-cleared',
  System = 'system',
  File = 'file',
  ActionCompleted = 'action-completed',
}

export enum View {
    Dashboard = 'Dashboard',
    Leads = 'Leads',
    Projects = 'Projects',
    Actions = 'Actions',
    Reports = 'Reports',
    Notifications = 'Notifications',
    Settings = 'Settings',
    LeadDetail = 'LeadDetail',
    ProjectDetail = 'ProjectDetail',
}

export enum LeadTemperature {
  Hot = 'Hot',
  Warm = 'Warm',
  Cold = 'Cold',
}

export interface User {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  phone: string;
  whatsapp: string;
  company: string;
  country: string;
}

export interface Activity {
  id: string;
  type: ActivityType;
  timestamp: string;
  details: string;
  user: User;
  followUpDate?: string;
  callDuration?: number; // in minutes
  recordingUrl?: string;
  recording_presigned_url?: string; // For frontend playback
  fileName?: string; // For file uploads
  fileUrl?: string; // For file uploads
}

export interface Project {
  id: string;
  name: string;
  location: string;
  status: 'Ongoing' | 'Completed' | 'Upcoming';
}

export interface Lead {
  id:string;
  name: string;
  phone: string;
  phone_e164?: string; // E.164 format for actions
  email: string;
  status: LeadStatus;
  temperature?: LeadTemperature;
  rating: number; // 1-5
  assignedTo: User;
  lastContacted: string;
  source: string;
  project: Project;
  activities: Activity[];
  propertyInterest: string;
  budgetMin: number;
  budgetMax: number;
  followUpAt?: string; // ISO 8601 string
}

// --- App-wide Settings ---

export type DefaultSendingChannel = 'whatsapp' | 'sms' | 'email';

export interface NotificationSettings {
  email: {
    followUpReminders: boolean;
    newLeadAssigned: boolean;
  };
  inApp: {
    overdueAlerts: boolean;
    newLeadAlerts: boolean;
  };
}

export interface PersonalisationSettings {
  defaultView: View;
  defaultSendingChannel: DefaultSendingChannel;
  displayName: 'full_name' | 'first_word';
}

export type ConnectionStatus = 'connected' | 'disconnected';

export interface MetaSettings {
  appId: string;
  appSecret: string;
  pageId: string;
  pageName: string;
  status: ConnectionStatus;
}

export interface GoogleAdsSettings {
  developerToken: string;
  customerId: string;
  status: ConnectionStatus;
}

export interface LinkedInSettings {
    status: ConnectionStatus;
}
export interface WordPressSettings {
    status: ConnectionStatus;
}
export interface WhatsAppSettings {
    status: ConnectionStatus;
}
export interface GoogleFormsSettings {
    status: ConnectionStatus;
}

export interface IntegrationSettings {
  meta: MetaSettings;
  googleAds: GoogleAdsSettings;
  linkedIn: LinkedInSettings;
  wordPress: WordPressSettings;
  whatsApp: WhatsAppSettings;
  googleForms: GoogleFormsSettings;
}

export interface AppSettings {
  personalisation: PersonalisationSettings;
  notifications: NotificationSettings;
  integrations: IntegrationSettings;
}