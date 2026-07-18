/* Application Constants & Category Configurations */

export const CATEGORIES = {
  Food: { icon: 'utensils', color: '#F97316' },        /* Orange */
  Travel: { icon: 'plane', color: '#06B6D4' },         /* Cyan */
  Shopping: { icon: 'shopping-bag', color: '#EC4899' },/* Pink */
  Bills: { icon: 'receipt', color: '#F43F5E' },         /* Rose */
  Education: { icon: 'graduation-cap', color: '#3B82F6' },/* Blue */
  Medical: { icon: 'heart-pulse', color: '#10B981' },   /* Emerald */
  Entertainment: { icon: 'clapperboard', color: '#8B5CF6' },/* Violet */
  Salary: { icon: 'wallet', color: '#22C55E' },        /* Green */
  Investment: { icon: 'trending-up', color: '#EAB308' },/* Yellow */
  Others: { icon: 'help-circle', color: '#64748B' }    /* Slate */
};

export const STORAGE_KEYS = {
  STATE: 'expense_tracker_pro_state'
};

export const DEFAULT_BUDGET = 20000;
export const DEFAULT_THEME = 'dark';

export const CURRENCY_CONFIG = {
  code: 'INR',
  locale: 'en-IN',
  symbol: '₹'
};
