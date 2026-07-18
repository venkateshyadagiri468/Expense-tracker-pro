/* Transactions Core Business Logic (Add, Delete, Edit, Sort) */
import appState from './state.js';
import { saveState } from './storage.js';
import { generateId, validateTransaction } from './utils.js';

/**
 * Creates and appends a transaction to global state.
 * Performs validation checks before appending.
 */
export function addTransaction(data) {
  const validation = validateTransaction(data);
  if (!validation.isValid) {
    return { success: false, errors: validation.errors };
  }

  const newTx = {
    id: generateId(),
    title: data.title.trim(),
    amount: parseFloat(data.amount),
    category: data.category,
    type: data.type,
    notes: data.notes ? data.notes.trim() : '',
    date: data.date,
    createdAt: new Date().toISOString()
  };

  const currentTxs = appState.getTransactions();
  appState.setTransactions([newTx, ...currentTxs]);
  saveState(appState);

  return { success: true, transaction: newTx };
}

/**
 * Updates an existing transaction by its unique ID.
 */
export function editTransaction(id, updatedData) {
  const currentTxs = appState.getTransactions();
  const txIndex = currentTxs.findIndex(tx => tx.id === id);

  if (txIndex === -1) {
    return { success: false, errors: { general: 'Transaction not found' } };
  }

  const validation = validateTransaction(updatedData);
  if (!validation.isValid) {
    return { success: false, errors: validation.errors };
  }

  const updatedTx = {
    ...currentTxs[txIndex],
    title: updatedData.title.trim(),
    amount: parseFloat(updatedData.amount),
    category: updatedData.category,
    type: updatedData.type,
    notes: updatedData.notes ? updatedData.notes.trim() : '',
    date: updatedData.date
  };

  const newTxs = [...currentTxs];
  newTxs[txIndex] = updatedTx;
  
  appState.setTransactions(newTxs);
  saveState(appState);

  return { success: true, transaction: updatedTx };
}

/**
 * Removes a transaction by ID from state
 */
export function deleteTransaction(id) {
  const currentTxs = appState.getTransactions();
  const filteredTxs = currentTxs.filter(tx => tx.id !== id);

  if (currentTxs.length === filteredTxs.length) {
    return false;
  }

  appState.setTransactions(filteredTxs);
  saveState(appState);
  return true;
}

/**
 * Gets a sorted list of transactions.
 * Default is by date descending.
 */
export function getSortedTransactions(transactions = appState.getTransactions(), sortBy = 'date', direction = 'desc') {
  return [...transactions].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'date') {
      comparison = new Date(a.date) - new Date(b.date);
    } else if (sortBy === 'amount') {
      comparison = a.amount - b.amount;
    } else if (sortBy === 'title') {
      comparison = a.title.localeCompare(b.title);
    } else if (sortBy === 'category') {
      comparison = a.category.localeCompare(b.category);
    }

    return direction === 'desc' ? -comparison : comparison;
  });
}
