/**
 * Format a date string for display
 * @param dateString Date string to format
 * @param format Optional format string (default: 'yyyy-MM-dd')
 * @returns Formatted date string
 */
export const formatDate = (dateString: string, format: string = 'yyyy-MM-dd'): string => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      return '';
    }
    
    // Simple formatting implementation
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    if (format === 'yyyy-MM-dd') {
      return `${year}-${month}-${day}`;
    }
    
    if (format === 'MM/dd/yyyy') {
      return `${month}/${day}/${year}`;
    }
    
    if (format === 'dd/MM/yyyy') {
      return `${day}/${month}/${year}`;
    }
    
    // Default to ISO format
    return date.toISOString().split('T')[0];
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
}; 