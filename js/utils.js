/* Utility & Helper Functions */
import { CURRENCY_CONFIG } from './constants.js';

/**
 * Format raw numbers to formatted currency strings (e.g. ₹20,000)
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat(CURRENCY_CONFIG.locale, {
    style: 'currency',
    currency: CURRENCY_CONFIG.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Format string dates to standard readable formats
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(CURRENCY_CONFIG.locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

/**
 * Format dates into friendly relative phrases like 'Today', 'Yesterday', or standard date
 */
export function formatRelativeDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const dString = date.toDateString();
  if (dString === today.toDateString()) {
    return 'Today';
  } else if (dString === yesterday.toDateString()) {
    return 'Yesterday';
  }
  return formatDate(dateString);
}

/**
 * Cryptographically secure unique identifier
 */
export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

/**
 * Validates fields for transaction creation or edits
 */
export function validateTransaction({ title, amount, category, type, date, notes }) {
  const errors = {};

  if (!title || title.trim().length === 0) {
    errors.title = 'Title is required';
  } else if (title.trim().length > 60) {
    errors.title = 'Title must be 60 characters or less';
  }

  const numericAmount = parseFloat(amount);
  if (amount === '' || amount === null || amount === undefined || isNaN(numericAmount)) {
    errors.amount = 'Amount is required';
  } else if (numericAmount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  } else if (numericAmount > 1000000000) {
    errors.amount = 'Amount exceeds maximum limit';
  }

  if (!category || category === '') {
    errors.category = 'Category is required';
  }

  if (!type || (type !== 'income' && type !== 'expense')) {
    errors.type = 'Type must be Income or Expense';
  }

  if (!date) {
    errors.date = 'Date is required';
  } else {
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      errors.date = 'Please enter a valid date';
    }
  }

  if (notes && notes.length > 250) {
    errors.notes = 'Notes must be 250 characters or less';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Global ripple click visual helper initialization
 */
export function initRippleEffect() {
  document.addEventListener('click', (e) => {
    const button = e.target.closest('.btn, .fab');
    if (!button) return;

    const ripple = document.createElement('span');
    ripple.classList.add('ripple');

    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = `${size}px`;

    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    const oldRipple = button.querySelector('.ripple');
    if (oldRipple) oldRipple.remove();

    button.appendChild(ripple);
    button.classList.add('btn-active-press');

    setTimeout(() => {
      ripple.remove();
      button.classList.remove('btn-active-press');
    }, 600);
  });
}

/**
 * Safe parser for floats
 */
export function parseAmount(val) {
  const parsed = parseFloat(val);
  return isNaN(parsed) ? 0 : parsed;
}
