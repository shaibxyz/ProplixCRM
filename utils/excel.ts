import { Lead } from '../types';
import * as XLSX from 'xlsx';

export const exportLeadsToExcel = (leads: Lead[]) => {
    const dataToExport = leads.map(lead => ({
        'Client Name': lead.name,
        'Phone': lead.phone,
        'Email': lead.email,
        'Project': lead.project.name,
        'Status': lead.status,
        'Temperature': lead.temperature || 'N/A',
        'Rating': lead.rating,
        'Source': lead.source,
        'Property Interest': lead.propertyInterest,
        'Min Budget': lead.budgetMin,
        'Max Budget': lead.budgetMax,
        'Assigned To': lead.assignedTo.name,
        'Last Contacted': new Date(lead.lastContacted).toLocaleDateString('en-IN'),
        'Follow-up Date': lead.followUpAt ? new Date(lead.followUpAt).toLocaleDateString('en-IN') : 'N/A',
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');

    // Auto-fit columns by calculating max width for each column
    const colWidths = Object.keys(dataToExport[0]).map(key => ({
        wch: Math.max(
            key.length, 
            ...dataToExport.map(row => (row[key as keyof typeof row] || '').toString().length)
        ) + 2 // Add padding
    }));
    worksheet["!cols"] = colWidths;
    
    const timestamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `proplix_leads_${timestamp}.xlsx`);
};