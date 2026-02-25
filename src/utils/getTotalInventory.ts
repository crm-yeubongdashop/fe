import { ProductInventory } from '../components/products/product-detail/types';

/**
 * Calculate the total inventory quantity for a product
 * @param inventories Array of product inventories
 * @returns Total inventory quantity
 */
export const getTotalInventory = (inventories: ProductInventory[]): number => {
  if (!inventories || inventories.length === 0) return 0;
  
  return inventories.reduce((total, inv) => total + inv.quantity, 0);
}; 