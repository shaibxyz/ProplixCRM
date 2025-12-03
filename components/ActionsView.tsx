import React, { useMemo } from 'react';
import { CalendarIcon, ChevronRightIcon, ClockIcon, CallIcon, MeetingIcon, WhatsAppIcon, MailIcon, NoteIcon } from './icons';
import { Lead, ActivityType } from '../types';
import { isOverdue, isToday } from '../utils/dateHelpers';

interface ActionsViewProps {
    leads: Lead[];
    onSelectLead: (lead: Lead) => void;
}

const actionIconMap: Record<string, React.ReactNode> = {
  [ActivityType.Call]: <CallIcon className="h-5 w-5 text-blue-500" />,
  [ActivityType.WhatsApp]: <WhatsAppIcon className="h-5 w-5 text-green-500" />,
  [ActivityType.Email]: <MailIcon className="h-5 w-5 text-red-500" />,
  [ActivityType.Meeting]: <MeetingIcon className="h-5 w-5 text-purple-500" />,
  'follow-up': <NoteIcon className="h-5 w-5 text-gray-500" />,
};

const actionTypes: { type: ActivityType; label: string }[] = [
    { type: ActivityType.Call, label: 'Call' },
    { type: ActivityType.WhatsApp, label: 'WhatsApp' },
    { type: ActivityType.Meeting, label: 'Meeting' },
    { type: ActivityType.Email, label: 'Email' },
];

// Parses "actionType::notes" from activity details
const getActionDetails = (lead: Lead): { type: string, notes: string } => {
    // Find the most recent scheduled activity for this lead
    const scheduledActivity = lead.activities
        .filter(a => a.type === ActivityType.FollowUpScheduled && new Date(a.timestamp).getTime() <= new Date(lead.followUpAt!).getTime())
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

    if (!scheduledActivity || !scheduledActivity.details.includes('::')) {
        return { type: 'follow-up', notes: '' };
    }

    const [type, notes] = scheduledActivity.details.split('::');
    return { type: type || 'follow-up', notes: notes || '' };
};


type CategoryStyle = 'overdue' | 'today' | 'upcoming';

const styleMap: Record<CategoryStyle, { titleColor: string; dateColor: string; icon: React.ReactNode; borderColor: string; }> = {
    overdue: {
        titleColor: 'text-red-600',
        dateColor: 'text-red-700',
        icon: <CalendarIcon className="w-6 h-6 mr-3" />,
        borderColor: 'border-red-500'
    },
    today: {
        titleColor: 'text-orange-600',
        dateColor: 'text-orange-700',
        icon: <ClockIcon className="w-6 h-6 mr-3" />,
        borderColor: 'border-orange-500'
    },
    upcoming: {
        titleColor: 'text-indigo-600',
        dateColor: 'text-gray-800',
        icon: <CalendarIcon className="w-6 h-6 mr-3" />,
        borderColor: 'border-indigo-500'
    }
};

const ActionCard: React.FC<{ lead: Lead; onSelectLead: (lead: Lead) => void; category: CategoryStyle }> = ({ lead, onSelectLead, category }) => {
    const { type, notes } = getActionDetails(lead);
    const styles = styleMap[category];
    const actionLabel = actionTypes.find(at => at.type === (type as ActivityType))?.label || 'Follow-up';

    return (
        <button 
            onClick={() => onSelectLead(lead)}
            className={`w-full text-left p-4 bg-white rounded-lg shadow-md hover:shadow-lg hover:border-indigo-400 border border-gray-200 transition-all duration-200 border-l-4 ${styles.borderColor}`}
        >
            <div className="flex justify-between items-start">
                <p className="font-bold text-gray-800 text-lg">{lead.name}</p>
                <div className="flex items-center text-xs text-gray-500 flex-shrink-0 ml-2">
                    <img src={lead.assignedTo.avatarUrl} alt={lead.assignedTo.name} className="h-5 w-5 rounded-full mr-1.5" />
                    <span>{lead.assignedTo.name}</span>
                </div>
            </div>

            <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center text-gray-700">
                    <div className="h-5 w-5 mr-2">{actionIconMap[type] || actionIconMap['follow-up']}</div>
                    <span className="font-semibold">{actionLabel}</span>
                </div>
                {notes && (
                    <div className="flex items-start text-gray-600">
                        <NoteIcon className="h-4 w-4 mr-2.5 mt-0.5 flex-shrink-0 text-gray-400" />
                        <p className="italic">"{notes}"</p>
                    </div>
                )}
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100">
                <div className={`flex items-center text-sm ${styles.dateColor}`}>
                    <ClockIcon className="h-4 w-4 mr-2" />
                    <span className="font-medium">
                        {new Date(lead.followUpAt!).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}
                    </span>
                </div>
            </div>
        </button>
    );
};


const ActionList: React.FC<{ title: string; leads: Lead[]; onSelectLead: (lead: Lead) => void; category: CategoryStyle }> = ({ title, leads, onSelectLead, category }) => {
    const styles = styleMap[category];
    return (
        <div className="mb-8">
            <h4 className={`text-xl font-semibold mb-4 flex items-center ${styles.titleColor}`}>
                {styles.icon}
                {title} ({leads.length})
            </h4>
            {leads.length > 0 ? (
                <div className="space-y-4">
                    {leads.map(lead => (
                        <ActionCard key={lead.id} lead={lead} onSelectLead={onSelectLead} category={category} />
                    ))}
                </div>
            ) : (
                 <div className="bg-white rounded-lg shadow-sm p-6 text-center border border-dashed">
                    <p className="text-gray-500">No {title.toLowerCase()} actions.</p>
                </div>
            )}
        </div>
    );
};


export const ActionsView: React.FC<ActionsViewProps> = ({ leads, onSelectLead }) => {
    
    const { overdue, today, upcoming } = useMemo(() => {
        const scheduledLeads = leads
            .filter(lead => !!lead.followUpAt)
            .sort((a, b) => new Date(a.followUpAt!).getTime() - new Date(b.followUpAt!).getTime());
        
        const overdueLeads: Lead[] = [];
        const todayLeads: Lead[] = [];
        const upcomingLeads: Lead[] = [];

        scheduledLeads.forEach(lead => {
            if (isOverdue(lead.followUpAt!)) {
                overdueLeads.push(lead);
            } else if (isToday(lead.followUpAt!)) {
                todayLeads.push(lead);
            } else {
                upcomingLeads.push(lead);
            }
        });

        // Overdue should be sorted with most recent overdue first
        overdueLeads.sort((a, b) => new Date(b.followUpAt!).getTime() - new Date(a.followUpAt!).getTime());

        return { overdue: overdueLeads, today: todayLeads, upcoming: upcomingLeads };
    }, [leads]);


    return (
        <div>
            <div className="flex items-center mb-6">
                 <CalendarIcon className="w-8 h-8 text-indigo-500 mr-3" />
                 <h3 className="text-3xl font-medium text-gray-700">Scheduled Actions</h3>
            </div>

            <div className="mt-4">
                <ActionList title="Overdue" leads={overdue} category="overdue" onSelectLead={onSelectLead} />
                <ActionList title="Due Today" leads={today} category="today" onSelectLead={onSelectLead} />
                <ActionList title="Upcoming" leads={upcoming} category="upcoming" onSelectLead={onSelectLead} />
            </div>
        </div>
    );
};