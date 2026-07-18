/* Chart.js Setup, Update, and Theme Sync Operations */
import { CATEGORIES } from './constants.js';

let categoryPieChart = null;
let monthlyExpenseChart = null;
let incomeVsExpenseChart = null;

/**
 * Retrieve theme styling details from CSS custom properties for Chart.js rendering
 */
function getChartThemeColors() {
  const root = document.documentElement;
  const isDark = document.body.getAttribute('data-theme') !== 'light';
  
  return {
    text: isDark ? '#94A3B8' : '#475569',
    grid: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
    primary: isDark ? '#3B82F6' : '#2563EB',
    income: isDark ? '#10B981' : '#059669',
    expense: isDark ? '#EF4444' : '#DC2626',
    tooltipBg: isDark ? '#1E293B' : '#FFFFFF',
    tooltipBorder: isDark ? '#334155' : '#E2E8F0',
    tooltipText: isDark ? '#F8FAFC' : '#0F172A'
  };
}

/**
 * Destroys existing chart instances to prepare for new data or theme changes
 */
export function destroyCharts() {
  if (categoryPieChart) {
    categoryPieChart.destroy();
    categoryPieChart = null;
  }
  if (monthlyExpenseChart) {
    monthlyExpenseChart.destroy();
    monthlyExpenseChart = null;
  }
  if (incomeVsExpenseChart) {
    incomeVsExpenseChart.destroy();
    incomeVsExpenseChart = null;
  }
}

/**
 * Aggregates expenses by category and renders the Doughnut Chart
 */
export function renderCategoryPie(transactions, canvasId = 'categoryPieCanvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const colors = getChartThemeColors();
  
  // Aggregate expenses
  const expenses = transactions.filter(t => t.type === 'expense');
  const totals = {};
  
  expenses.forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + parseFloat(t.amount);
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);
  const backgroundColors = labels.map(cat => CATEGORIES[cat]?.color || '#64748B');

  if (categoryPieChart) {
    categoryPieChart.destroy();
  }

  if (labels.length === 0) {
    // Render an empty chart
    categoryPieChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['No Expense Data'],
        datasets: [{
          data: [1],
          backgroundColor: [colors.grid],
          borderWidth: 1,
          borderColor: colors.tooltipBorder
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        }
      }
    });
    return;
  }

  categoryPieChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: backgroundColors,
        borderWidth: 2,
        borderColor: colors.tooltipBg,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            color: colors.text,
            font: { family: 'Inter', size: 11, weight: 500 },
            padding: 12,
            boxWidth: 12,
            boxHeight: 12,
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipText,
          bodyColor: colors.text,
          borderColor: colors.tooltipBorder,
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: function(context) {
              const value = context.raw;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = Math.round((value / total) * 100);
              return `  ₹${value.toLocaleString()} (${percentage}%)`;
            }
          }
        }
      }
    }
  });
}

/**
 * Render historical expenses trends by month
 */
export function renderMonthlyExpenses(transactions, canvasId = 'monthlyExpenseCanvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const colors = getChartThemeColors();
  
  // Aggregate expenses by month (format: YYYY-MM)
  const monthlyData = {};
  
  transactions.forEach(t => {
    if (t.type !== 'expense') return;
    const date = new Date(t.date);
    const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' });
    monthlyData[monthKey] = (monthlyData[monthKey] || 0) + parseFloat(t.amount);
  });

  // Sort chronologically (assume inputs are in sensible date ranges, or sort keys)
  const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
    return new Date(a) - new Date(b);
  }).slice(-6); // Last 6 months

  const labels = sortedMonths;
  const data = sortedMonths.map(m => monthlyData[m]);

  if (monthlyExpenseChart) {
    monthlyExpenseChart.destroy();
  }

  monthlyExpenseChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Spent Amount',
        data,
        backgroundColor: colors.primary,
        borderRadius: 6,
        hoverBackgroundColor: colors.primary + 'CC'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipText,
          bodyColor: colors.text,
          borderColor: colors.tooltipBorder,
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: function(context) {
              return ` Spent: ₹${context.raw.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: colors.text, font: { family: 'Inter' } }
        },
        y: {
          grid: { color: colors.grid },
          ticks: {
            color: colors.text,
            font: { family: 'Inter' },
            callback: function(value) {
              return '₹' + value.toLocaleString();
            }
          }
        }
      }
    }
  });
}

/**
 * Renders Side-by-Side comparison of Incomes vs Expenses
 */
export function renderIncomeVsExpense(transactions, canvasId = 'incomeExpenseCanvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const colors = getChartThemeColors();
  
  // Aggregate both by month
  const incomeData = {};
  const expenseData = {};
  
  transactions.forEach(t => {
    const date = new Date(t.date);
    const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' });
    
    if (t.type === 'income') {
      incomeData[monthKey] = (incomeData[monthKey] || 0) + parseFloat(t.amount);
    } else {
      expenseData[monthKey] = (expenseData[monthKey] || 0) + parseFloat(t.amount);
    }
  });

  // Get distinct list of months
  const allMonths = [...new Set([...Object.keys(incomeData), ...Object.keys(expenseData)])];
  const sortedMonths = allMonths.sort((a, b) => new Date(a) - new Date(b)).slice(-6);

  const labels = sortedMonths;
  const incomeValues = sortedMonths.map(m => incomeData[m] || 0);
  const expenseValues = sortedMonths.map(m => expenseData[m] || 0);

  if (incomeVsExpenseChart) {
    incomeVsExpenseChart.destroy();
  }

  incomeVsExpenseChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Income',
          data: incomeValues,
          backgroundColor: colors.income,
          borderRadius: 4,
          barPercentage: 0.8,
          categoryPercentage: 0.8
        },
        {
          label: 'Expense',
          data: expenseValues,
          backgroundColor: colors.expense,
          borderRadius: 4,
          barPercentage: 0.8,
          categoryPercentage: 0.8
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: colors.text,
            font: { family: 'Inter', size: 11 },
            boxWidth: 10,
            boxHeight: 10
          }
        },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipText,
          bodyColor: colors.text,
          borderColor: colors.tooltipBorder,
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: function(context) {
              return ` ${context.dataset.label}: ₹${context.raw.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: colors.text, font: { family: 'Inter' } }
        },
        y: {
          grid: { color: colors.grid },
          ticks: {
            color: colors.text,
            font: { family: 'Inter' },
            callback: function(value) {
              return '₹' + value.toLocaleString();
            }
          }
        }
      }
    }
  });
}

/**
 * Updates all chart drawings under a single state change trigger
 */
export function updateAllCharts(transactions) {
  renderCategoryPie(transactions);
  renderMonthlyExpenses(transactions);
  renderIncomeVsExpense(transactions);
}
