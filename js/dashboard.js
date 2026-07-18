/* Dashboard Summary Metric Calculations & Counter Animations */
import appState from './state.js';
import { formatCurrency } from './utils.js';

/**
 * Animate a numeric text element from a starting number to an ending number
 * @param {HTMLElement} element 
 * @param {number} start 
 * @param {number} end 
 * @param {number} duration - animation length in ms
 * @param {boolean} isCurrency - whether to format the number as currency
 */
export function animateValue(element, start, end, duration = 800, isCurrency = true) {
  if (!element) return;
  
  // Parse elements
  const startNum = parseFloat(start) || 0;
  const endNum = parseFloat(end) || 0;
  
  if (startNum === endNum) {
    element.textContent = isCurrency ? formatCurrency(endNum) : endNum.toLocaleString();
    return;
  }
  
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    // Easing function (outQuad)
    const easeProgress = progress * (2 - progress);
    const currentValue = easeProgress * (endNum - startNum) + startNum;
    
    element.textContent = isCurrency 
      ? formatCurrency(currentValue) 
      : Math.floor(currentValue).toLocaleString();
      
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      element.textContent = isCurrency ? formatCurrency(endNum) : endNum.toLocaleString();
    }
  };
  
  window.requestAnimationFrame(step);
}

/**
 * Calculate financial tallies based on provided transaction list
 */
export function calculateMetrics(transactions = appState.getTransactions(), budget = appState.getBudget()) {
  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach(tx => {
    const amt = parseFloat(tx.amount) || 0;
    if (tx.type === 'income') {
      totalIncome += amt;
    } else if (tx.type === 'expense') {
      totalExpense += amt;
    }
  });

  const balance = totalIncome - totalExpense;
  const savings = Math.max(0, totalIncome - totalExpense);
  const budgetRemaining = budget - totalExpense;

  return {
    balance,
    income: totalIncome,
    expense: totalExpense,
    savings,
    budgetRemaining
  };
}

/**
 * Calculate auxiliary analytical statistics
 */
export function calculateStatistics(transactions = appState.getTransactions()) {
  const expenses = transactions.filter(t => t.type === 'expense');
  const incomes = transactions.filter(t => t.type === 'income');

  // Highest Expense
  const highestExpense = expenses.length > 0 
    ? Math.max(...expenses.map(t => t.amount)) 
    : 0;

  // Highest Income
  const highestIncome = incomes.length > 0 
    ? Math.max(...incomes.map(t => t.amount)) 
    : 0;

  // Average Spending
  const averageSpending = expenses.length > 0 
    ? expenses.reduce((sum, t) => sum + t.amount, 0) / expenses.length 
    : 0;

  // Top Category
  const categoryTotals = {};
  expenses.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  let topCategory = 'N/A';
  let topCategoryAmount = 0;
  
  Object.entries(categoryTotals).forEach(([category, total]) => {
    if (total > topCategoryAmount) {
      topCategoryAmount = total;
      topCategory = category;
    }
  });

  return {
    highestExpense,
    highestIncome,
    averageSpending,
    totalTransactions: transactions.length,
    topCategory,
    topCategoryAmount
  };
}
