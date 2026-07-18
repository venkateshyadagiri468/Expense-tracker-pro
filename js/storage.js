/* LocalStorage Operations Adapter */
import { STORAGE_KEYS, DEFAULT_BUDGET, DEFAULT_THEME } from './constants.js';

/**
 * Loads dashboard data state from LocalStorage.
 * Returns default layout if nothing is found.
 */
export function loadState() {
  try {
    const rawData = localStorage.getItem(STORAGE_KEYS.STATE);
    if (!rawData) {
      return {
        transactions: [],
        budget: DEFAULT_BUDGET,
        theme: DEFAULT_THEME
      };
    }
    
    const parsed = JSON.parse(rawData);
    return {
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      budget: parsed.budget !== undefined ? parseFloat(parsed.budget) : DEFAULT_BUDGET,
      theme: parsed.theme || DEFAULT_THEME
    };
  } catch (error) {
    console.error('Failed to parse state from localStorage, falling back to defaults:', error);
    return {
      transactions: [],
      budget: DEFAULT_BUDGET,
      theme: DEFAULT_THEME
    };
  }
}

/**
 * Save active application state fields to LocalStorage.
 * @param {Object} state - The current state object containing transactions, budget, theme
 */
export function saveState(state) {
  try {
    const dataToSave = {
      transactions: state.getTransactions(),
      budget: state.getBudget(),
      theme: state.getTheme()
    };
    localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(dataToSave));
    return true;
  } catch (error) {
    console.error('Failed to save state to localStorage:', error);
    return false;
  }
}

/**
 * Clears application details from LocalStorage
 */
export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEYS.STATE);
    return true;
  } catch (error) {
    console.error('Failed to clear state from localStorage:', error);
    return false;
  }
}
