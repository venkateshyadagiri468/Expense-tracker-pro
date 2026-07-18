/* Application State Management (Pub-Sub pattern) */
import { DEFAULT_BUDGET, DEFAULT_THEME } from './constants.js';

class StateManager {
  constructor() {
    this.listeners = {};
    this.state = {
      transactions: [],
      budget: DEFAULT_BUDGET,
      theme: DEFAULT_THEME,
      filters: {
        search: '',
        category: '',
        type: '',
        month: '',       /* YYYY-MM */
        dateFrom: '',
        dateTo: ''
      }
    };
  }

  /**
   * Register listener callback for specific events
   * @param {string} event 
   * @param {Function} callback 
   */
  subscribe(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);

    // Return an unsubscribe function
    return () => {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    };
  }

  /**
   * Broadcast events to all listeners
   * @param {string} event 
   * @param {any} data 
   */
  notify(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (err) {
          console.error(`Error in state subscriber for event: ${event}`, err);
        }
      });
    }
  }

  // Getters
  getTransactions() {
    return [...this.state.transactions];
  }

  getBudget() {
    return this.state.budget;
  }

  getTheme() {
    return this.state.theme;
  }

  getFilters() {
    return { ...this.state.filters };
  }

  // Setters & Mutators
  setTransactions(transactions) {
    this.state.transactions = [...transactions];
    this.notify('transactions_updated', this.state.transactions);
  }

  setBudget(budget) {
    const numericBudget = parseFloat(budget);
    this.state.budget = isNaN(numericBudget) ? DEFAULT_BUDGET : numericBudget;
    this.notify('budget_updated', this.state.budget);
  }

  setTheme(theme) {
    this.state.theme = theme;
    this.notify('theme_updated', this.state.theme);
  }

  setFilters(newFilters) {
    this.state.filters = {
      ...this.state.filters,
      ...newFilters
    };
    this.notify('filters_updated', this.state.filters);
  }

  resetFilters() {
    this.state.filters = {
      search: '',
      category: '',
      type: '',
      month: '',
      dateFrom: '',
      dateTo: ''
    };
    this.notify('filters_updated', this.state.filters);
  }

  /**
   * Hydrate state on initial load
   */
  initialize(loadedData) {
    if (loadedData) {
      if (Array.isArray(loadedData.transactions)) {
        this.state.transactions = loadedData.transactions;
      }
      if (loadedData.budget !== undefined && loadedData.budget !== null) {
        this.state.budget = parseFloat(loadedData.budget) || DEFAULT_BUDGET;
      }
      if (loadedData.theme) {
        this.state.theme = loadedData.theme;
      }
    }
    
    // Broadcast initial state load to setup UI
    this.notify('transactions_updated', this.state.transactions);
    this.notify('budget_updated', this.state.budget);
    this.notify('theme_updated', this.state.theme);
  }
}

export const appState = new StateManager();
export default appState;
