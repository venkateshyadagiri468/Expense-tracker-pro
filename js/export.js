/* CSV Exporter utilizing Blob and File APIs */

/**
 * Serializes list of transactions and triggers a CSV file download
 * @param {Array} transactions 
 */
export function exportToCSV(transactions) {
  if (!transactions || transactions.length === 0) {
    return { success: false, message: 'No transactions to export.' };
  }

  // 1. Column Headers
  const headers = ['Date', 'Type', 'Category', 'Amount', 'Title', 'Notes'];

  // 2. Format individual row cells (handling double quotes escaping)
  const rows = transactions.map(tx => {
    const date = tx.date;
    const type = tx.type.toUpperCase();
    const category = tx.category;
    const amount = tx.amount;
    
    // Escape fields that might contain commas or double quotes
    const title = `"${tx.title.replace(/"/g, '""')}"`;
    const notes = `"${(tx.notes || '').replace(/"/g, '""')}"`;

    return [date, type, category, amount, title, notes].join(',');
  });

  // 3. Assemble complete CSV content string
  const csvString = [headers.join(','), ...rows].join('\n');

  try {
    // 4. Create text blob with Unicode byte-order mark (BOM) for Excel compatibility
    const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    // 5. Dynamic anchor insertion to invoke save prompt
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().split('T')[0];
    
    link.href = url;
    link.setAttribute('download', `expense_tracker_export_${timestamp}.csv`);
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    
    // 6. Memory cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return { success: true, message: 'Exported successfully.' };
  } catch (error) {
    console.error('CSV creation failed:', error);
    return { success: false, message: 'Export process failed.' };
  }
}
