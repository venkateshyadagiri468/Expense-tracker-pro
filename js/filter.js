/* Compound Filters Processor */

/**
 * Filter list of transactions based on active filter criteria
 * @param {Array} transactions 
 * @param {Object} filters 
 */
export function filterTransactions(transactions, filters) {
  if (!filters) return transactions;

  return transactions.filter(tx => {
    // 1. Category Filter
    if (filters.category && filters.category !== '') {
      if (tx.category.toLowerCase() !== filters.category.toLowerCase()) {
        return false;
      }
    }

    // 2. Type Filter
    if (filters.type && filters.type !== '') {
      if (tx.type.toLowerCase() !== filters.type.toLowerCase()) {
        return false;
      }
    }

    // 3. Month Filter (format: YYYY-MM)
    if (filters.month && filters.month !== '') {
      const dateObj = new Date(tx.date);
      if (isNaN(dateObj.getTime())) return false;
      
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const txMonthKey = `${year}-${month}`;
      
      if (txMonthKey !== filters.month) {
        return false;
      }
    }

    // 4. Date Range Filters (inclusive)
    if (filters.dateFrom && filters.dateFrom !== '') {
      if (tx.date < filters.dateFrom) {
        return false;
      }
    }
    if (filters.dateTo && filters.dateTo !== '') {
      if (tx.date > filters.dateTo) {
        return false;
      }
    }

    // 5. Search Text Filter (checks title, category, and notes)
    if (filters.search && filters.search.trim() !== '') {
      const query = filters.search.toLowerCase().trim();
      const matchTitle = tx.title.toLowerCase().includes(query);
      const matchCategory = tx.category.toLowerCase().includes(query);
      const matchNotes = tx.notes ? tx.notes.toLowerCase().includes(query) : false;

      if (!matchTitle && !matchCategory && !matchNotes) {
        return false;
      }
    }

    return true;
  });
}
