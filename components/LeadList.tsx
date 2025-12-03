import React, { useState, useMemo, useEffect } from 'react';
import { Lead, LeadStatus, ActivityType, LeadTemperature, User, DefaultSendingChannel } from '../types';
import { PhoneIcon, WhatsAppIcon, MailIcon, StarIcon, ChevronUpIcon, FilterIcon, ChevronDownIcon, CalendarIcon, FireIcon, SunIcon, SnowflakeIcon, TrashIcon, UserCircleIcon, LocationMarkerIcon, BriefcaseIcon } from './icons';

interface LeadListProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onLogAction: (targetId: string, action: string) => Promise<void>;
  onAddInstantActivity: (leadId: string, activityType: ActivityType, details: string) => void;
  onBulkAssign?: (leadIds: string[], userId: string) => void;
  onDelete?: (leadIds: string[]) => void;
  users?: User[];
  defaultSendingChannel: DefaultSendingChannel;
}

const statusColorMap: Record<LeadStatus, string> = {
  [LeadStatus.New]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200',
  [LeadStatus.Contacted]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200',
  [LeadStatus.Interested]: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200',
  [LeadStatus.Hot]: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200',
  [LeadStatus.Converted]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
  [LeadStatus.Lost]: 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
};

const temperatureConfig: Record<LeadTemperature, { icon: React.ElementType; color: string; }> = {
    [LeadTemperature.Hot]: { icon: FireIcon, color: 'text-red-500' },
    [LeadTemperature.Warm]: { icon: SunIcon, color: 'text-orange-500' },
    [LeadTemperature.Cold]: { icon: SnowflakeIcon, color: 'text-blue-500' },
};

type SortKey = 'name' | 'assignedTo' | 'status' | 'lastContacted' | 'followUpAt' | 'temperature' | 'project' | 'lastVisit';

const isOverdue = (dateString: string) => new Date(dateString) < new Date();

const Rating: React.FC<{ rating: number }> = ({ rating }) => (
    <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
            <StarIcon key={i} className={i < rating ? 'text-yellow-400' : 'text-gray-300'} />
        ))}
    </div>
);

const TableHeader: React.FC<{ children: React.ReactNode, onClick: () => void, sortDirection: 'asc' | 'desc' | 'none' }> = ({ children, onClick, sortDirection }) => (
    <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer sticky top-0 z-10" onClick={onClick}>
        <span className="flex items-center">
            {children}
            {sortDirection === 'asc' && <ChevronUpIcon className="ml-1 h-4 w-4 text-gray-600 dark:text-gray-300" />}
            {sortDirection === 'desc' && <ChevronDownIcon className="ml-1 h-4 w-4 text-gray-600 dark:text-gray-300" />}
        </span>
    </th>
);

// Helper to get last visit details
const getLastVisit = (lead: Lead) => {
    const visit = lead.activities.find(a => a.type === ActivityType.SiteVisit || a.type === ActivityType.OfficeVisit);
    return visit ? { date: visit.timestamp, type: visit.type } : null;
};

export const LeadList: React.FC<LeadListProps> = ({ leads, onSelectLead, onLogAction, onAddInstantActivity, onBulkAssign, onDelete, users, defaultSendingChannel }) => {
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [visitFilter, setVisitFilter] = useState<'all' | ActivityType.SiteVisit | ActivityType.OfficeVisit>('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isVisitFilterOpen, setIsVisitFilterOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({ key: 'lastContacted', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isAssignDropdownOpen, setIsAssignDropdownOpen] = useState(false);
  const leadsPerPage = 10;
  
  const handleOpenWhatsApp = (e164phone?: string) => {
      if (!e164phone) return;
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const url = isMobile 
          ? `whatsapp://send?phone=${e164phone.replace('+', '')}`
          : `https://web.whatsapp.com/send?phone=${e164phone.replace('+', '')}`;
      window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDialNumber = (phone?: string) => {
      if (!phone) return;
      window.open(`tel:${phone}`);
  };

  const handleOpenEmail = (email?: string) => {
      if (!email) return;
      window.open(`mailto:${email}`);
  };


  const sortedAndFilteredLeads = useMemo(() => {
    let filtered = leads;
    
    // Status Filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(lead => lead.status === statusFilter);
    }

    // Visit Filter
    if (visitFilter !== 'all') {
      filtered = filtered.filter(lead => 
          lead.activities.some(a => a.type === visitFilter)
      );
    }

    return [...filtered].sort((a, b) => {
      let aValue, bValue;
      if (sortConfig.key === 'assignedTo') {
        aValue = a.assignedTo.name;
        bValue = b.assignedTo.name;
      } else if (sortConfig.key === 'project') {
        aValue = a.project.name;
        bValue = b.project.name;
      } else if (sortConfig.key === 'followUpAt') {
        aValue = a.followUpAt ? new Date(a.followUpAt).getTime() : 0;
        bValue = b.followUpAt ? new Date(b.followUpAt).getTime() : 0;
      } else if (sortConfig.key === 'temperature') {
        const order = { [LeadTemperature.Hot]: 1, [LeadTemperature.Warm]: 2, [LeadTemperature.Cold]: 3 };
        aValue = a.temperature ? order[a.temperature] : 4;
        bValue = b.temperature ? order[b.temperature] : 4;
      } else if (sortConfig.key === 'lastVisit') {
        const visitA = getLastVisit(a);
        const visitB = getLastVisit(b);
        aValue = visitA ? new Date(visitA.date).getTime() : 0;
        bValue = visitB ? new Date(visitB.date).getTime() : 0;
      } else {
        aValue = a[sortConfig.key];
        bValue = b[sortConfig.key];
      }
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [leads, statusFilter, visitFilter, sortConfig]);

  const totalPages = Math.ceil(sortedAndFilteredLeads.length / leadsPerPage);
  const paginatedLeads = sortedAndFilteredLeads.slice((currentPage - 1) * leadsPerPage, currentPage * leadsPerPage);

  const handleSort = (key: SortKey) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };
  
  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
        setCurrentPage(newPage);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.checked) {
          const allIds = new Set(sortedAndFilteredLeads.map(l => l.id));
          setSelectedIds(allIds);
      } else {
          setSelectedIds(new Set());
      }
  };

  const handleSelectRow = (id: string) => {
      const newSelected = new Set(selectedIds);
      if (newSelected.has(id)) {
          newSelected.delete(id);
      } else {
          newSelected.add(id);
      }
      setSelectedIds(newSelected);
  };
  
  const executeBulkAssign = (userId: string) => {
      if (onBulkAssign && selectedIds.size > 0) {
          onBulkAssign(Array.from(selectedIds), userId);
          setSelectedIds(new Set());
          setIsAssignDropdownOpen(false);
      }
  };

  const executeBulkDelete = () => {
      if (onDelete && selectedIds.size > 0) {
          if (confirm(`Are you sure you want to delete ${selectedIds.size} leads?`)) {
              onDelete(Array.from(selectedIds));
              setSelectedIds(new Set());
          }
      }
  }

  const isDefaultChannel = (channel: 'whatsapp' | 'email') => defaultSendingChannel === channel;

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden relative">
      {selectedIds.size > 0 && (
          <div className="absolute top-0 left-0 right-0 h-16 bg-indigo-50 dark:bg-indigo-900/80 z-20 flex items-center justify-between px-4 border-b border-indigo-100 dark:border-indigo-700 animate-fade-in">
              <span className="font-semibold text-indigo-900 dark:text-indigo-100">{selectedIds.size} Selected</span>
              <div className="flex items-center space-x-2">
                  <div className="relative">
                      <button 
                        onClick={() => setIsAssignDropdownOpen(!isAssignDropdownOpen)}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                          <UserCircleIcon className="h-4 w-4 mr-2"/>
                          Assign to
                      </button>
                      {isAssignDropdownOpen && users && (
                        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg z-30 border dark:border-gray-600">
                            {users.map(user => (
                                <button key={user.id} onClick={() => executeBulkAssign(user.id)} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">
                                    {user.name}
                                </button>
                            ))}
                        </div>
                      )}
                  </div>
                  <button onClick={executeBulkDelete} className="flex items-center px-3 py-1.5 text-sm font-medium text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-md hover:bg-red-100 dark:hover:bg-red-900/70">
                      <TrashIcon className="h-4 w-4 mr-2"/>
                      Delete
                  </button>
              </div>
          </div>
      )}

      <div className="p-4 flex justify-between items-center border-b dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">All Leads</h2>
        <div className="flex items-center space-x-3">
            
            {/* Visit Filter */}
            <div className="relative">
                <button onClick={() => setIsVisitFilterOpen(!isVisitFilterOpen)} className="flex items-center px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600">
                    <LocationMarkerIcon className="h-4 w-4 text-gray-500 dark:text-gray-400"/>
                    <span className="ml-2 hidden sm:inline">
                        {visitFilter === 'all' ? 'Filter Visits' : visitFilter === ActivityType.SiteVisit ? 'Has Site Visit' : 'Has Office Visit'}
                    </span>
                    <ChevronDownIcon className="ml-1 h-3 w-3" />
                </button>
                {isVisitFilterOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg z-20 border dark:border-gray-600">
                        <a href="#" onClick={(e) => { e.preventDefault(); setVisitFilter('all'); setIsVisitFilterOpen(false); }} className={`block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 ${visitFilter === 'all' ? 'bg-gray-50 dark:bg-gray-600 font-semibold' : ''}`}>All</a>
                        <a href="#" onClick={(e) => { e.preventDefault(); setVisitFilter(ActivityType.SiteVisit); setIsVisitFilterOpen(false); }} className={`block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 ${visitFilter === ActivityType.SiteVisit ? 'bg-gray-50 dark:bg-gray-600 font-semibold' : ''}`}>Has Site Visit</a>
                        <a href="#" onClick={(e) => { e.preventDefault(); setVisitFilter(ActivityType.OfficeVisit); setIsVisitFilterOpen(false); }} className={`block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 ${visitFilter === ActivityType.OfficeVisit ? 'bg-gray-50 dark:bg-gray-600 font-semibold' : ''}`}>Has Office Visit</a>
                    </div>
                )}
            </div>

            {/* Status Filter */}
            <div className="relative">
            <button onClick={() => setIsFilterOpen(!isFilterOpen)} className="flex items-center px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600">
                <FilterIcon />
                <span className="ml-2 hidden sm:inline">Status</span>
                <ChevronDownIcon className="ml-1 h-3 w-3" />
            </button>
            {isFilterOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg z-20 border dark:border-gray-600 max-h-60 overflow-y-auto">
                    <a href="#" onClick={(e) => { e.preventDefault(); setStatusFilter('all'); setIsFilterOpen(false); }} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">All Statuses</a>
                    {Object.values(LeadStatus).map(status => (
                        <a href="#" key={status} onClick={(e) => { e.preventDefault(); setStatusFilter(status); setIsFilterOpen(false); }} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">{status}</a>
                    ))}
                </div>
            )}
            </div>
        </div>
      </div>
      <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-center sticky top-0 z-10">
                 <input 
                    type="checkbox" 
                    onChange={handleSelectAll}
                    checked={sortedAndFilteredLeads.length > 0 && selectedIds.size === sortedAndFilteredLeads.length}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-600" 
                 />
              </th>
              <TableHeader onClick={() => handleSort('name')} sortDirection={sortConfig.key === 'name' ? sortConfig.direction : 'none'}>Client Name</TableHeader>
              <TableHeader onClick={() => handleSort('project')} sortDirection={sortConfig.key === 'project' ? sortConfig.direction : 'none'}>Project</TableHeader>
              <TableHeader onClick={() => handleSort('status')} sortDirection={sortConfig.key === 'status' ? sortConfig.direction : 'none'}>Status</TableHeader>
              <TableHeader onClick={() => handleSort('lastVisit')} sortDirection={sortConfig.key === 'lastVisit' ? sortConfig.direction : 'none'}>Last Visit</TableHeader>
              <TableHeader onClick={() => handleSort('followUpAt')} sortDirection={sortConfig.key === 'followUpAt' ? sortConfig.direction : 'none'}>Follow-up</TableHeader>
              <TableHeader onClick={() => handleSort('lastContacted')} sortDirection={sortConfig.key === 'lastContacted' ? sortConfig.direction : 'none'}>Last Contacted</TableHeader>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider sticky top-0 z-10">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedLeads.map((lead) => {
              const lastVisit = getLastVisit(lead);
              return (
              <tr key={lead.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${selectedIds.has(lead.id) ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''}`} onClick={() => onSelectLead(lead)}>
                <td className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-transparent text-center" onClick={(e) => e.stopPropagation()}>
                    <input 
                        type="checkbox" 
                        checked={selectedIds.has(lead.id)}
                        onChange={() => handleSelectRow(lead.id)}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-600"
                    />
                </td>
                <td className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <div className="flex items-center">
                    <p className="text-gray-900 dark:text-gray-100 whitespace-no-wrap font-semibold hover:text-indigo-600 dark:hover:text-indigo-400">
                      {lead.name}
                    </p>
                    {lead.temperature && (
                        <span title={lead.temperature} className={`ml-2 ${temperatureConfig[lead.temperature].color}`}>
                            {React.createElement(temperatureConfig[lead.temperature].icon, { className: 'h-4 w-4' })}
                        </span>
                    )}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 whitespace-no-wrap">{lead.phone}</p>
                </td>
                <td className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <p className="text-gray-900 dark:text-gray-100 whitespace-no-wrap font-semibold">{lead.project.name}</p>
                  <p className="text-gray-600 dark:text-gray-400 whitespace-no-wrap">{lead.project.location}</p>
                </td>
                <td className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <span className={`px-2 py-1 font-semibold leading-tight rounded-full ${statusColorMap[lead.status]}`}>
                    {lead.status}
                  </span>
                </td>
                <td className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                    {lastVisit ? (
                        <div className="flex items-center text-gray-700 dark:text-gray-300">
                            {lastVisit.type === ActivityType.SiteVisit ? (
                                <LocationMarkerIcon className="h-4 w-4 mr-1 text-cyan-500" />
                            ) : (
                                <BriefcaseIcon className="h-4 w-4 mr-1 text-teal-500" />
                            )}
                            <span className="text-xs font-medium">{new Date(lastVisit.date).toLocaleDateString()}</span>
                        </div>
                    ) : (
                        <span className="text-gray-400 text-xs">-</span>
                    )}
                </td>
                 <td className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                    {lead.followUpAt ? (
                        <div className="flex items-center">
                             {isOverdue(lead.followUpAt) && <CalendarIcon className="h-4 w-4 text-red-500 mr-1"/>}
                            <p className={`whitespace-no-wrap ${isOverdue(lead.followUpAt) ? 'text-red-500 font-semibold' : 'text-gray-900 dark:text-gray-100'}`}>
                                {new Date(lead.followUpAt).toLocaleDateString()}
                            </p>
                        </div>
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 whitespace-no-wrap">-</p>
                    )}
                </td>
                <td className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <p className="text-gray-900 dark:text-gray-100 whitespace-no-wrap">
                    {new Date(lead.lastContacted).toLocaleDateString()}
                  </p>
                </td>
                <td className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <div className="flex items-center space-x-2">
                    <button onClick={async (e) => {
                      e.stopPropagation();
                      await onLogAction(lead.id, 'quick_call_dialer');
                      onAddInstantActivity(lead.id, ActivityType.Call, 'Call initiated from CRM.');
                      handleDialNumber(lead.phone);
                    }} className="p-2 text-gray-500 dark:text-gray-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 hover:text-blue-600" aria-label={`Call ${lead.name}`}><PhoneIcon /></button>
                    <button onClick={async (e) => {
                       e.stopPropagation();
                       await onLogAction(lead.id, 'quick_open_whatsapp');
                       onAddInstantActivity(lead.id, ActivityType.WhatsApp, 'WhatsApp chat opened from CRM.');
                       handleOpenWhatsApp(lead.phone_e164);
                    }} className={`p-2 text-gray-500 dark:text-gray-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 hover:text-green-600 ${isDefaultChannel('whatsapp') ? 'bg-indigo-100 dark:bg-indigo-900/50' : ''}`} aria-label={`WhatsApp ${lead.name}`}><WhatsAppIcon /></button>
                  </div>
                </td>
              </tr>
            );
            })}
          </tbody>
        </table>
      </div>
       <div className="px-5 py-4 bg-transparent border-t dark:border-gray-700 flex flex-col xs:flex-row items-center xs:justify-between">
            <span className="text-xs xs:text-sm text-gray-900 dark:text-gray-300">
                Showing {paginatedLeads.length > 0 ? (currentPage - 1) * leadsPerPage + 1 : 0} to {Math.min(currentPage * leadsPerPage, sortedAndFilteredLeads.length)} of {sortedAndFilteredLeads.length} Entries
            </span>
            <div className="inline-flex mt-2 xs:mt-0">
                <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="text-sm bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold py-2 px-4 rounded-l disabled:opacity-50 disabled:cursor-not-allowed">
                    Prev
                </button>
                <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages || totalPages === 0} className="text-sm bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold py-2 px-4 rounded-r disabled:opacity-50 disabled:cursor-not-allowed">
                    Next
                </button>
            </div>
        </div>
    </div>
  );
};