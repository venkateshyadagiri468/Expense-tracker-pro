/* Main Application Orchestration, DOM Bindings, and UI Events */
import { CATEGORIES } from './constants.js';
import { formatCurrency, formatRelativeDate, initRippleEffect, generateId } from './utils.js';
import appState from './state.js';
import { loadState, saveState } from './storage.js';
import { addTransaction, editTransaction, deleteTransaction, getSortedTransactions } from './transaction.js';
import { calculateMetrics, calculateStatistics, animateValue } from './dashboard.js';
import { calculateBudgetStatus } from './budget.js';
import { updateAllCharts, destroyCharts } from './chart.js';
import { filterTransactions } from './filter.js';
import { highlightText } from './search.js';
import { exportToCSV } from './export.js';

// Cache elements
const DOM = {
  // Theme & Layout
  body: document.body,
  btnThemeToggle: document.getElementById('btnThemeToggle'),
  themeIconLight: document.querySelector('.theme-icon-light'),
  themeIconDark: document.querySelector('.theme-icon-dark'),
  
  // Modals Buttons
  btnShortcutsGuide: document.getElementById('btnShortcutsGuide'),
  btnSetBudget: document.getElementById('btnSetBudget'),
  fabAddTransaction: document.getElementById('fabAddTransaction'),
  btnEmptyAdd: document.getElementById('btnEmptyAdd'),
  
  // Dashboard Metrics
  valBalance: document.getElementById('valBalance'),
  valIncome: document.getElementById('valIncome'),
  valExpense: document.getElementById('valExpense'),
  valSavings: document.getElementById('valSavings'),
  valBudgetRemaining: document.getElementById('valBudgetRemaining'),
  budgetPercentLabel: document.getElementById('budgetPercentLabel'),
  budgetLimitLabel: document.getElementById('budgetLimitLabel'),
  budgetProgressBar: document.getElementById('budgetProgressBar'),

  // Charts Panels
  barChartTitle: document.getElementById('barChartTitle'),
  tabMonthlyTrend: document.getElementById('tabMonthlyTrend'),
  tabIncomeExpense: document.getElementById('tabIncomeExpense'),
  monthlyExpenseCanvas: document.getElementById('monthlyExpenseCanvas'),
  incomeExpenseCanvas: document.getElementById('incomeExpenseCanvas'),

  // Statistics
  statHighestExpense: document.getElementById('statHighestExpense'),
  statHighestIncome: document.getElementById('statHighestIncome'),
  statAverageSpending: document.getElementById('statAverageSpending'),
  statTxCount: document.getElementById('statTxCount'),
  statTopCategory: document.getElementById('statTopCategory'),
  statTopCategoryAmount: document.getElementById('statTopCategoryAmount'),

  // Toolbar Filters
  filterSearch: document.getElementById('filterSearch'),
  filterCategory: document.getElementById('filterCategory'),
  filterType: document.getElementById('filterType'),
  filterMonth: document.getElementById('filterMonth'),
  filterDateFrom: document.getElementById('filterDateFrom'),
  filterDateTo: document.getElementById('filterDateTo'),
  btnResetFilters: document.getElementById('btnResetFilters'),
  btnExportCSV: document.getElementById('btnExportCSV'),

  // Transaction List Table
  transactionsCountHeader: document.getElementById('transactionsCountHeader'),
  filterNotice: document.getElementById('filterNotice'),
  txTableContainer: document.getElementById('txTableContainer'),
  txTableBody: document.getElementById('txTableBody'),
  txEmptyState: document.getElementById('txEmptyState'),

  // Modal Transaction Form
  modalTransaction: document.getElementById('modalTransaction'),
  transactionModalTitle: document.getElementById('transactionModalTitle'),
  btnCloseTxModal: document.getElementById('btnCloseTxModal'),
  btnCancelTxModal: document.getElementById('btnCancelTxModal'),
  formTransaction: document.getElementById('formTransaction'),
  txId: document.getElementById('txId'),
  typeExpense: document.getElementById('typeExpense'),
  typeIncome: document.getElementById('typeIncome'),
  txTitle: document.getElementById('txTitle'),
  txAmount: document.getElementById('txAmount'),
  txDate: document.getElementById('txDate'),
  txCategory: document.getElementById('txCategory'),
  txNotes: document.getElementById('txNotes'),
  
  // Validation Error Tags
  errTxType: document.getElementById('errTxType'),
  errTxTitle: document.getElementById('errTxTitle'),
  errTxAmount: document.getElementById('errTxAmount'),
  errTxDate: document.getElementById('errTxDate'),
  errTxCategory: document.getElementById('errTxCategory'),
  errTxNotes: document.getElementById('errTxNotes'),

  // Modal Budget Form
  modalBudget: document.getElementById('modalBudget'),
  btnCloseBudgetModal: document.getElementById('btnCloseBudgetModal'),
  btnCancelBudgetModal: document.getElementById('btnCancelBudgetModal'),
  formBudget: document.getElementById('formBudget'),
  budgetLimitInput: document.getElementById('budgetLimitInput'),
  errBudgetLimit: document.getElementById('errBudgetLimit'),

  // Modal Shortcuts
  modalShortcuts: document.getElementById('modalShortcuts'),
  btnCloseShortcutsModal: document.getElementById('btnCloseShortcutsModal'),
  btnDismissShortcuts: document.getElementById('btnDismissShortcuts'),

  // Toast Box
  toastContainer: document.getElementById('toastContainer')
};

// Application state caches for transitions (storing old values to enable count-up increments)
let previousMetrics = { balance: 0, income: 0, expense: 0, savings: 0, budgetRemaining: 0 };
let currentActiveChartTab = 'trend'; // trend or income_expense

/* ----------------------------------------------------
 * Toast Notifications System
 * ---------------------------------------------------- */
export function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconName = 'check-circle';
  if (type === 'error') iconName = 'alert-octagon';
  if (type === 'warning') iconName = 'alert-triangle';
  if (type === 'info') iconName = 'info';

  toast.innerHTML = `
    <i data-lucide="${iconName}"></i>
    <span>${message}</span>
  `;

  DOM.toastContainer.appendChild(toast);
  lucide.createIcons();

  // Trigger Slide-Out after 3.5s
  setTimeout(() => {
    toast.classList.add('toast-closing');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 3500);
}

/* ----------------------------------------------------
 * Modal Management Utilities
 * ---------------------------------------------------- */
function openModal(modalEl) {
  modalEl.classList.add('active');
  document.body.style.overflow = 'hidden'; // lock scrolling
}

function closeModal(modalEl) {
  modalEl.classList.remove('active');
  document.body.style.overflow = ''; // unlock scrolling
}

function closeAllModals() {
  closeModal(DOM.modalTransaction);
  closeModal(DOM.modalBudget);
  closeModal(DOM.modalShortcuts);
}

/* ----------------------------------------------------
 * Form Operations (Transaction & Budget)
 * ---------------------------------------------------- */
function resetTxForm() {
  DOM.txId.value = '';
  DOM.txTitle.value = '';
  DOM.txAmount.value = '';
  DOM.txDate.value = new Date().toISOString().split('T')[0]; // Default to today
  DOM.txCategory.selectedIndex = 0;
  DOM.txNotes.value = '';
  DOM.typeExpense.checked = true;
  
  // Clear error classes
  document.querySelectorAll('.form-group').forEach(el => {
    el.classList.remove('has-error');
  });
  document.querySelectorAll('.form-error-message').forEach(el => {
    el.textContent = '';
  });
}

function openAddTxModal() {
  resetTxForm();
  DOM.transactionModalTitle.textContent = 'Add Transaction';
  openModal(DOM.modalTransaction);
  setTimeout(() => DOM.txTitle.focus(), 100);
}

function openEditTxModal(tx) {
  resetTxForm();
  DOM.transactionModalTitle.textContent = 'Edit Transaction';
  DOM.txId.value = tx.id;
  DOM.txTitle.value = tx.title;
  DOM.txAmount.value = tx.amount;
  DOM.txDate.value = tx.date;
  DOM.txCategory.value = tx.category;
  DOM.txNotes.value = tx.notes || '';
  
  if (tx.type === 'income') {
    DOM.typeIncome.checked = true;
  } else {
    DOM.typeExpense.checked = true;
  }
  
  openModal(DOM.modalTransaction);
  setTimeout(() => DOM.txTitle.focus(), 100);
}

function openBudgetModal() {
  DOM.budgetLimitInput.value = appState.getBudget();
  DOM.errBudgetLimit.textContent = '';
  DOM.budgetLimitInput.parentElement.classList.remove('has-error');
  openModal(DOM.modalBudget);
  setTimeout(() => DOM.budgetLimitInput.focus(), 100);
}

/* ----------------------------------------------------
 * Rendering Core Logic
 * ---------------------------------------------------- */

// Populate options dropdowns on load
function setupCategoryDropdowns() {
  const categoryKeys = Object.keys(CATEGORIES);
  
  // Appending categories select filters
  categoryKeys.forEach(cat => {
    // 1. Transaction form select options
    const optionForm = document.createElement('option');
    optionForm.value = cat;
    optionForm.textContent = cat;
    DOM.txCategory.appendChild(optionForm);

    // 2. Toolbar filter option
    const optionFilter = document.createElement('option');
    optionFilter.value = cat;
    optionFilter.textContent = cat;
    DOM.filterCategory.appendChild(optionFilter);
  });
}

/**
 * Re-computes financial details and animates value updates
 */
function updateDashboardMetrics() {
  const transactions = appState.getTransactions();
  const budget = appState.getBudget();
  
  const metrics = calculateMetrics(transactions, budget);
  
  // Value counters animation
  animateValue(DOM.valBalance, previousMetrics.balance, metrics.balance);
  animateValue(DOM.valIncome, previousMetrics.income, metrics.income);
  animateValue(DOM.valExpense, previousMetrics.expense, metrics.expense);
  animateValue(DOM.valSavings, previousMetrics.savings, metrics.savings);
  animateValue(DOM.valBudgetRemaining, previousMetrics.budgetRemaining, metrics.budgetRemaining);
  
  // Cache previous metric metrics to use in subsequent transitions
  previousMetrics = { ...metrics };

  // Budget warnings rendering
  const budgetStatus = calculateBudgetStatus(metrics.expense, budget);
  DOM.budgetPercentLabel.textContent = `${budgetStatus.percentage}% Spent`;
  DOM.budgetLimitLabel.textContent = `Limit: ${formatCurrency(budget)}`;
  
  DOM.budgetProgressBar.style.width = `${budgetStatus.percentage}%`;
  DOM.budgetProgressBar.className = `budget-progress-bar ${budgetStatus.warningClass}`;
  
  // Trigger budget notifications if warnings escalate
  if (budgetStatus.warningLevel === 'danger') {
    DOM.valBudgetRemaining.style.color = 'var(--color-expense)';
  } else if (budgetStatus.warningLevel === 'warning') {
    DOM.valBudgetRemaining.style.color = 'var(--color-warning)';
  } else {
    DOM.valBudgetRemaining.style.color = 'var(--text-primary)';
  }
}

/**
 * Renders calculations of bottom statistics grids
 */
function updateDashboardStatistics() {
  const stats = calculateStatistics(appState.getTransactions());
  
  DOM.statHighestExpense.textContent = formatCurrency(stats.highestExpense);
  DOM.statHighestIncome.textContent = formatCurrency(stats.highestIncome);
  DOM.statAverageSpending.textContent = formatCurrency(stats.averageSpending);
  DOM.statTxCount.textContent = stats.totalTransactions;
  DOM.statTopCategory.textContent = stats.topCategory;
  
  DOM.statTopCategoryAmount.textContent = stats.topCategoryAmount > 0 
    ? `${formatCurrency(stats.topCategoryAmount)} Total`
    : '₹0 Total';
}

/**
 * Filter transactions and render table rows
 */
function renderTransactionsTable() {
  const allTxs = appState.getTransactions();
  const filters = appState.getFilters();
  
  const filteredTxs = filterTransactions(allTxs, filters);
  const sortedTxs = getSortedTransactions(filteredTxs, 'date', 'desc');

  // Update header count and filter notices
  const count = sortedTxs.length;
  DOM.transactionsCountHeader.textContent = `Transactions (${count})`;
  
  // Filter active notices
  const hasActiveFilters = Object.values(filters).some(val => val !== '');
  if (hasActiveFilters) {
    DOM.filterNotice.textContent = `Showing ${count} of ${allTxs.length} entries (Filters active)`;
    DOM.filterNotice.style.color = 'var(--color-warning)';
  } else {
    DOM.filterNotice.textContent = `Showing all ${allTxs.length} entries`;
    DOM.filterNotice.style.color = 'var(--text-secondary)';
  }

  // Clear existing table content
  DOM.txTableBody.innerHTML = '';

  if (count === 0) {
    DOM.txTableContainer.style.display = 'none';
    DOM.txEmptyState.style.display = 'flex';
    return;
  }

  DOM.txTableContainer.style.display = 'block';
  DOM.txEmptyState.style.display = 'none';

  sortedTxs.forEach(tx => {
    const tr = document.createElement('tr');
    tr.id = `row-${tx.id}`;
    
    // Formatting date
    const dateFormatted = formatRelativeDate(tx.date);
    
    // Category mapping details
    const catMeta = CATEGORIES[tx.category] || { icon: 'help-circle', color: '#64748B' };
    
    // Highlight title/notes if matching search query
    const searchQuery = filters.search;
    const highlightedTitle = highlightText(tx.title, searchQuery);
    const highlightedNotes = tx.notes ? highlightText(tx.notes, searchQuery) : '';

    // Values color class
    const amountVal = formatCurrency(tx.amount);
    const amountClass = tx.type === 'income' ? 'tx-amount tx-income' : 'tx-amount tx-expense';
    const typeBadge = tx.type === 'income' ? 'type-income-tag' : 'type-expense-tag';

    tr.innerHTML = `
      <td>${dateFormatted}</td>
      <td>
        <span class="tx-type-tag ${typeBadge}">${tx.type}</span>
      </td>
      <td>
        <div class="tx-category-badge" style="background-color: ${catMeta.color}15; color: ${catMeta.color}">
          <span class="tx-category-icon">
            <i data-lucide="${catMeta.icon}"></i>
          </span>
          <span>${tx.category}</span>
        </div>
      </td>
      <td>
        <div class="tx-title-cell">${highlightedTitle}</div>
        ${tx.notes ? `<div class="tx-notes-text">${highlightedNotes}</div>` : ''}
      </td>
      <td>
        <span class="${amountClass}">
          ${tx.type === 'income' ? '+' : '-'}&nbsp;${amountVal}
        </span>
      </td>
      <td style="text-align: right;">
        <div class="tx-actions">
          <button class="btn-table-action btn-table-action-edit" data-id="${tx.id}" title="Edit transaction">
            <i data-lucide="edit-3"></i>
          </button>
          <button class="btn-table-action btn-table-action-delete" data-id="${tx.id}" title="Delete transaction">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    `;

    DOM.txTableBody.appendChild(tr);
  });

  // Re-run Lucide processor
  lucide.createIcons();
}

/**
 * Handle switching charts displays between standard trend bars and income comparisons
 */
function switchChartCanvas(tab) {
  currentActiveChartTab = tab;
  
  if (tab === 'trend') {
    DOM.barChartTitle.textContent = 'Monthly Spending Trends';
    DOM.tabMonthlyTrend.style.background = 'var(--bg-card)';
    DOM.tabMonthlyTrend.style.color = 'var(--text-primary)';
    DOM.tabIncomeExpense.style.background = 'transparent';
    DOM.tabIncomeExpense.style.color = 'var(--text-secondary)';

    DOM.monthlyExpenseCanvas.style.display = 'block';
    DOM.incomeExpenseCanvas.style.display = 'none';
  } else {
    DOM.barChartTitle.textContent = 'Income vs Expenses';
    DOM.tabIncomeExpense.style.background = 'var(--bg-card)';
    DOM.tabIncomeExpense.style.color = 'var(--text-primary)';
    DOM.tabMonthlyTrend.style.background = 'transparent';
    DOM.tabMonthlyTrend.style.color = 'var(--text-secondary)';

    DOM.monthlyExpenseCanvas.style.display = 'none';
    DOM.incomeExpenseCanvas.style.display = 'block';
  }
  
  // Re-run chart updates
  const activeFilters = appState.getFilters();
  const currentFiltered = filterTransactions(appState.getTransactions(), activeFilters);
  updateAllCharts(currentFiltered);
}

/* ----------------------------------------------------
 * Event Handlers Binding
 * ---------------------------------------------------- */
function registerEventListeners() {
  
  // Floating Action Trigger (+) & Empty buttons
  DOM.fabAddTransaction.addEventListener('click', openAddTxModal);
  DOM.btnEmptyAdd.addEventListener('click', openAddTxModal);

  // Close modals buttons
  DOM.btnCloseTxModal.addEventListener('click', () => closeModal(DOM.modalTransaction));
  DOM.btnCancelTxModal.addEventListener('click', () => closeModal(DOM.modalTransaction));
  DOM.btnCloseBudgetModal.addEventListener('click', () => closeModal(DOM.modalBudget));
  DOM.btnCancelBudgetModal.addEventListener('click', () => closeModal(DOM.modalBudget));
  DOM.btnSetBudget.addEventListener('click', openBudgetModal);
  
  DOM.btnShortcutsGuide.addEventListener('click', () => openModal(DOM.modalShortcuts));
  DOM.btnCloseShortcutsModal.addEventListener('click', () => closeModal(DOM.modalShortcuts));
  DOM.btnDismissShortcuts.addEventListener('click', () => closeModal(DOM.modalShortcuts));

  // Chart switching tabs
  DOM.tabMonthlyTrend.addEventListener('click', () => switchChartCanvas('trend'));
  DOM.tabIncomeExpense.addEventListener('click', () => switchChartCanvas('income_expense'));

  // Modals backdrop clicks to close
  window.addEventListener('click', (e) => {
    if (e.target === DOM.modalTransaction) closeModal(DOM.modalTransaction);
    if (e.target === DOM.modalBudget) closeModal(DOM.modalBudget);
    if (e.target === DOM.modalShortcuts) closeModal(DOM.modalShortcuts);
  });

  // Theme Toggler
  DOM.btnThemeToggle.addEventListener('click', toggleTheme);

  // Live filter input events
  DOM.filterSearch.addEventListener('input', (e) => {
    appState.setFilters({ search: e.target.value });
  });

  DOM.filterCategory.addEventListener('change', (e) => {
    appState.setFilters({ category: e.target.value });
  });

  DOM.filterType.addEventListener('change', (e) => {
    appState.setFilters({ type: e.target.value });
  });

  DOM.filterMonth.addEventListener('change', (e) => {
    appState.setFilters({ month: e.target.value });
  });

  DOM.filterDateFrom.addEventListener('change', (e) => {
    appState.setFilters({ dateFrom: e.target.value });
  });

  DOM.filterDateTo.addEventListener('change', (e) => {
    appState.setFilters({ dateTo: e.target.value });
  });

  DOM.btnResetFilters.addEventListener('click', () => {
    DOM.filterSearch.value = '';
    DOM.filterCategory.selectedIndex = 0;
    DOM.filterType.selectedIndex = 0;
    DOM.filterMonth.value = '';
    DOM.filterDateFrom.value = '';
    DOM.filterDateTo.value = '';
    appState.resetFilters();
    showToast('Filters cleared', 'info');
  });

  // Table row actions (Edit & Delete delegation)
  DOM.txTableBody.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.btn-table-action-edit');
    const deleteBtn = e.target.closest('.btn-table-action-delete');

    if (editBtn) {
      const id = editBtn.dataset.id;
      const tx = appState.getTransactions().find(t => t.id === id);
      if (tx) openEditTxModal(tx);
    }

    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      const row = document.getElementById(`row-${id}`);
      
      // visual fade-out before removal
      if (row) {
        row.classList.add('row-fade-out');
        row.addEventListener('animationend', () => {
          const success = deleteTransaction(id);
          if (success) {
            showToast('Transaction deleted successfully', 'success');
          }
        });
      }
    }
  });

  // Transaction form submit handler
  DOM.formTransaction.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Gather values
    const id = DOM.txId.value;
    const type = DOM.formTransaction.elements['txType'].value;
    const title = DOM.txTitle.value;
    const amount = DOM.txAmount.value;
    const date = DOM.txDate.value;
    const category = DOM.txCategory.value;
    const notes = DOM.txNotes.value;

    const data = { type, title, amount, date, category, notes };
    
    // Clear validation error containers
    document.querySelectorAll('.form-group').forEach(el => el.classList.remove('has-error'));
    document.querySelectorAll('.form-error-message').forEach(el => el.textContent = '');

    let result;
    if (id) {
      result = editTransaction(id, data);
    } else {
      result = addTransaction(data);
    }

    if (result.success) {
      closeModal(DOM.modalTransaction);
      showToast(id ? 'Transaction updated successfully!' : 'Transaction created successfully!', 'success');
    } else {
      // Map validation errors to fields
      Object.entries(result.errors).forEach(([field, msg]) => {
        // Find input element to mark container error
        let inputEl = document.getElementById(`tx${field.charAt(0).toUpperCase() + field.slice(1)}`);
        
        // Custom check for type radio
        if (field === 'type') {
          DOM.errTxType.textContent = msg;
          DOM.errTxType.parentElement.classList.add('has-error');
        } else if (inputEl) {
          const errorMsgEl = document.getElementById(`errTx${field.charAt(0).toUpperCase() + field.slice(1)}`);
          if (errorMsgEl) errorMsgEl.textContent = msg;
          inputEl.parentElement.classList.add('has-error');
        }
      });
      showToast('Please correct form errors.', 'error');
    }
  });

  // Budget form submit handler
  DOM.formBudget.addEventListener('submit', (e) => {
    e.preventDefault();
    const limit = DOM.budgetLimitInput.value;
    
    DOM.budgetLimitInput.parentElement.classList.remove('has-error');
    DOM.errBudgetLimit.textContent = '';

    if (!limit || parseFloat(limit) <= 0) {
      DOM.budgetLimitInput.parentElement.classList.add('has-error');
      DOM.errBudgetLimit.textContent = 'Enter a value greater than 0';
      return;
    }

    appState.setBudget(limit);
    saveState(appState);
    closeModal(DOM.modalBudget);
    showToast(`Monthly budget set to ${formatCurrency(limit)}`, 'success');
  });

  // CSV Exporter Action
  DOM.btnExportCSV.addEventListener('click', () => {
    // We export the current active filtered transaction list
    const filteredTxs = filterTransactions(appState.getTransactions(), appState.getFilters());
    const res = exportToCSV(filteredTxs);
    if (res.success) {
      showToast(res.message, 'success');
    } else {
      showToast(res.message, 'error');
    }
  });

  // Keyboard Shortcuts global hooks
  window.addEventListener('keydown', (e) => {
    const isEditing = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT';
    
    // Ctrl + N: New Transaction (only check modifier)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      openAddTxModal();
    }
    
    // Ctrl + F: Focus Search input
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      if (!isEditing) {
        e.preventDefault();
        DOM.filterSearch.focus();
        showToast('Search focused', 'info');
      }
    }
    
    // Ctrl + D: Toggle theme
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      toggleTheme();
    }

    // Ctrl + /: Shortcuts Help Guide
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      openModal(DOM.modalShortcuts);
    }
    
    // Escape: Close modals
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });
}

/* ----------------------------------------------------
 * Theme Toggler Logic
 * ---------------------------------------------------- */
function toggleTheme() {
  const currentTheme = appState.getTheme();
  const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  appState.setTheme(targetTheme);
  saveState(appState);
}

function updateThemeUI(theme) {
  DOM.body.setAttribute('data-theme', theme);
  
  if (theme === 'light') {
    DOM.themeIconLight.style.display = 'block';
    DOM.themeIconDark.style.display = 'none';
    showToast('Switched to Light mode', 'info');
  } else {
    DOM.themeIconLight.style.display = 'none';
    DOM.themeIconDark.style.display = 'block';
    showToast('Switched to Dark mode', 'info');
  }

  // Redraw Chart.js objects to match theme colors (fonts and grids)
  const activeFilters = appState.getFilters();
  const currentFiltered = filterTransactions(appState.getTransactions(), activeFilters);
  updateAllCharts(currentFiltered);
}

/* ----------------------------------------------------
 * Application Initialization
 * ---------------------------------------------------- */
function init() {
  // Initialize ripple effects on buttons
  initRippleEffect();
  
  // Set up categories select dropdowns
  setupCategoryDropdowns();
  
  // Load state and hydrate
  const loadedData = loadState();
  
  // Setup listener subscriptions BEFORE hydration so notifications trigger updates
  appState.subscribe('transactions_updated', (txs) => {
    updateDashboardMetrics();
    updateDashboardStatistics();
    renderTransactionsTable();
    
    // Redraw charts using current filters
    const currentFiltered = filterTransactions(txs, appState.getFilters());
    updateAllCharts(currentFiltered);
  });

  appState.subscribe('budget_updated', () => {
    updateDashboardMetrics();
  });

  appState.subscribe('theme_updated', (theme) => {
    updateThemeUI(theme);
  });

  appState.subscribe('filters_updated', (filters) => {
    renderTransactionsTable();
    
    // Refresh charts for filtered data
    const currentFiltered = filterTransactions(appState.getTransactions(), filters);
    updateAllCharts(currentFiltered);
  });

  // Hydrate State (triggers subscriptions automatically)
  appState.initialize(loadedData);

  // Set default initial theme class on body
  DOM.body.setAttribute('data-theme', appState.getTheme());
  if (appState.getTheme() === 'light') {
    DOM.themeIconLight.style.display = 'block';
    DOM.themeIconDark.style.display = 'none';
  } else {
    DOM.themeIconLight.style.display = 'none';
    DOM.themeIconDark.style.display = 'block';
  }

  // Set up event listeners
  registerEventListeners();

  // Load Lucide SVGs
  lucide.createIcons();
  
  // Show welcoming toast
  showToast('Welcome to Expense Tracker Pro!', 'info');
}

// Kickstart application on load
window.addEventListener('DOMContentLoaded', init);
