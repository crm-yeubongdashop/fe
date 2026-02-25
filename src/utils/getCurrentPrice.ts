import { ProductPrice } from '../components/products/product-detail/types';

/**
 * Get the current price of a product
 * @param prices Array of product prices
 * @returns Formatted price string
 */
export const getCurrentPrice = (prices: ProductPrice[]): string => {
  if (!prices || prices.length === 0) return 'N/A';
  
  // Find the active price (no end date or end date in the future)
  const now = new Date();
  const activePrice = prices.find(price => 
    !price.end_date || new Date(price.end_date) > now
  );
  
  if (activePrice) {
    return `${activePrice.price} ${activePrice.currency}`;
  }
  
  // If no active price, return the most recent one
  const sortedPrices = [...prices].sort((a, b) => 
    new Date(b.start_date).getTime() - new Date(a.start_date).getTime()
  );
  
  return `${sortedPrices[0].price} ${sortedPrices[0].currency}`;
}; 