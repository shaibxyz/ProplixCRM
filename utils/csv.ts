
import { Lead } from '../types';
import * as XLSX from 'xlsx';

// Function to convert an array of objects to a CSV string and trigger download
export const exportLeadsToCSV = (leads: Lead[]) => {
  const headers = [
    'Client Name',
    'Phone',
    'Email',
    'Project',
    'Status',
    'Temperature',
    'Rating',
    'Source',
    'Property Interest',
    'Min Budget',
    'Max Budget',
    'Assigned To',
    'Last Contacted',
    'Follow-up Date',
  ];

  const rows = leads.map(lead => [
    `"${(lead.name || '').replace(/"/g, '""')}"`, // Handle names with quotes
    lead.phone,
    lead.email,
    `"${(lead.project?.name || '').replace(/"/g, '""')}"`,
    lead.status,
    lead.temperature || 'N/A',
    lead.rating,
    lead.source,
    `"${(lead.propertyInterest || '').replace(/"/g, '""')}"`,
    lead.budgetMin,
    lead.budgetMax,
    `"${(lead.assignedTo?.name || '').replace(/"/g, '""')}"`,
    lead.lastContacted ? new Date(lead.lastContacted).toLocaleDateString('en-IN') : '',
    lead.followUpAt ? new Date(lead.followUpAt).toLocaleDateString('en-IN') : 'N/A',
  ]);

  const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  const timestamp = new Date().toISOString().slice(0, 10);
  link.setAttribute("download", `proplix_leads_${timestamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Function to parse a CSV or Excel file and return headers and data
export const parseCSVFile = (file: File): Promise<{ headers: string[], data: any[] }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = new Uint8Array(event.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                
                if (!json || json.length === 0) {
                    resolve({ headers: [], data: [] });
                    return;
                }

                const headers = json[0] as string[];
                const dataRows = json.slice(1).map((row: any[]) => {
                    const rowData: { [key: string]: any } = {};
                    headers.forEach((header, index) => {
                        rowData[header] = row[index];
                    });
                    return rowData;
                });

                resolve({ headers, data: dataRows });
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsArrayBuffer(file);
    });
};