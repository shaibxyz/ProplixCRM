
import { Lead } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportLeadsToPDF = (leads: Lead[]) => {
    // Handle potential default export issues with CDN modules and types
    const JsPDF = jsPDF as any;
    const doc = new (JsPDF.default || JsPDF)({
        orientation: 'landscape',
    });
    const timestamp = new Date();

    // Title
    doc.setFontSize(18);
    doc.text('Proplix CRM - Lead Export', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${timestamp.toLocaleString('en-IN')}`, 14, 29);

    // Table
    const tableColumn = ["Client Name", "Phone", "Project", "Status", "Source", "Temperature", "Assigned To"];
    const tableRows: (string | number)[][] = [];

    leads.forEach(lead => {
        const leadData = [
            lead.name,
            lead.phone,
            lead.project?.name || 'N/A',
            lead.status,
            lead.source,
            lead.temperature || 'N/A',
            lead.assignedTo?.name || 'Unassigned',
        ];
        tableRows.push(leadData);
    });

    // Check if autoTable is attached to the doc object (common in some CDNs) or imported
    if ((doc as any).autoTable) {
         (doc as any).autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 35,
            theme: 'grid',
            headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
            styles: { font: 'helvetica', fontSize: 9 },
        });
    } else {
         // Fallback to imported function
         const runAutoTable = (autoTable as any).default || autoTable;
         runAutoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 35,
            theme: 'grid',
            headStyles: { fillColor: [79, 70, 229] },
            styles: { font: 'helvetica', fontSize: 9 },
        });
    }

    const pageCount = doc.getNumberOfPages();
    for(let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 25, doc.internal.pageSize.height - 10);
    }
    
    const filenameTimestamp = timestamp.toISOString().slice(0, 10);
    doc.save(`proplix_leads_${filenameTimestamp}.pdf`);
};