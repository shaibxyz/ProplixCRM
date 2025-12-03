import React, { useMemo } from 'react';
import { CalendarIcon, ChevronRightIcon, ClockIcon } from './icons';
import { Lead } from '../types';

interface FollowUpsProps {
    leads: Lead[];
    onSelectLead: (lead: Lead) => void;
}

const isOverdue = (dateString: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set time to the beginning of today.
    const date = new Date(dateString);
    date.setHours(0, 0, 0, 0); // Set time to beginning of the follow-up day.
    return date < today;
};

const isToday = (dateString: string) => {
    const today = new Date();
    const date = new Date(dateString);
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
};

type CategoryStyle = 'overdue' | 'today' | 'upcoming';

const styleMap: Record<CategoryStyle, { titleColor: string; dateColor: string; icon: React.ReactNode }> = {
    overdue: {
        titleColor: 'text-red-600',
        dateColor: 'text-red-600 font-medium',
        icon: <CalendarIcon className="w-6 h-6 mr-3" />
    },
    today: {
        titleColor: 'text-orange-600',
        dateColor: 'text-orange-600 font-medium',
        icon: <ClockIcon className="w-6 h-6 mr-3" />
    },
    upcoming: {
        titleColor: 'text-gray-700',
        dateColor: 'text-gray-600',
        icon: <CalendarIcon className="w-6 h-6 mr-3" />
    }
};

const FollowUpList: React.FC<{ title: string; leads: Lead[]; onSelectLead: (lead: Lead) => void; category: CategoryStyle }> = ({ title, leads, onSelectLead, category }) => {
    const styles = styleMap[category];
    return (
        <div className="mb-8">
            <h4 className={`text-xl font-semibold mb-4 flex items-center ${styles.titleColor}`}>
                {styles.icon}
                {title} ({leads.length})
            </h4>
            {leads.length > 0 ? (
                <div className="bg-white rounded-lg shadow-md divide-y divide-gray-200">
                    {leads.map(lead => (
                        <button key={lead.id} onClick={() => onSelectLead(lead)} className="w-full text-left p-4 hover:bg-gray-50 flex justify-between items-center transition-colors">
                            <div>
                                <p className="font-semibold text-gray-900">{lead.name}</p>
                                <p className={`text-sm ${styles.dateColor}`}>
                                    {new Date(lead.followUpAt!).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}
                                </p>
                            </div>
                            <ChevronRightIcon className="text-gray-400" />
                        </button>
                    ))}
                </div>
            ) : (
                 <div className="bg-white rounded-lg shadow-md p-6 text-center border border-dashed">
                    <p className="text-gray-500">No {title.toLowerCase()} follow-ups.</p>
                </div>
            )}
        </div>
    );
};


export const FollowUps: React.FC<FollowUpsProps> = ({ leads, onSelectLead }) => {
    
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
                 <h3 className="text-3xl font-medium text-gray-700">Follow-ups</h3>
            </div>

            <div className="mt-4">
                <FollowUpList title="Overdue" leads={overdue} category="overdue" onSelectLead={onSelectLead} />
                <FollowUpList title="Due Today" leads={today} category="today" onSelectLead={onSelectLead} />
                <FollowUpList title="Upcoming" leads={upcoming} category="upcoming" onSelectLead={onSelectLead} />
            </div>
        </div>
    );
};
