/* Budget calculations, progress styling thresholds, and alerts */

/**
 * Calculates budget usage metrics and returns status styles/text warnings
 * @param {number} totalExpense 
 * @param {number} budget 
 */
export function calculateBudgetStatus(totalExpense, budget) {
  const safeBudget = parseFloat(budget) || 0;
  const safeExpense = parseFloat(totalExpense) || 0;

  if (safeBudget <= 0) {
    return {
      percentage: 0,
      warningClass: '',
      warningLevel: 'none', // none, warning, danger
      message: 'Set a budget to track spending.'
    };
  }

  const ratio = safeExpense / safeBudget;
  const percentage = Math.min(100, Math.round(ratio * 100));

  let warningClass = '';
  let warningLevel = 'none';
  let message = 'Budget is within healthy limits.';

  if (ratio >= 0.9) {
    warningClass = 'budget-warning-high';
    warningLevel = 'danger';
    message = `Critical: Spent ${percentage}% of monthly budget!`;
  } else if (ratio >= 0.7) {
    warningClass = 'budget-warning-medium';
    warningLevel = 'warning';
    message = `Warning: Spent ${percentage}% of monthly budget!`;
  }

  return {
    percentage,
    warningClass,
    warningLevel,
    message
  };
}
