/* Text Search Matcher and Visual Highlighting Utility */

/**
 * Escapes regex special characters to prevent runtime errors
 * @param {string} string 
 */
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Wraps occurrences of matching search queries with a highlighter span tag
 * @param {string} text - The original string
 * @param {string} query - The search query term
 */
export function highlightText(text, query) {
  if (!text) return '';
  if (!query || query.trim() === '') return text;

  const trimmedQuery = query.trim();
  try {
    const escapedQuery = escapeRegExp(trimmedQuery);
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    return text.replace(regex, '<span class="highlight">$1</span>');
  } catch (error) {
    console.error('Highlight regex matching failed:', error);
    return text;
  }
}
