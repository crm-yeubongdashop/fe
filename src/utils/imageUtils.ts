/**
 * Utility functions for handling image URLs
 */

const DEFAULT_PLACEHOLDER = '/placeholder-product.jpg';

/**
 * Ensures that an image URL is properly formatted with the base URL if needed
 * @param url The image URL to format
 * @returns The formatted image URL
 */
export const formatImageUrl = (url?: string): string => {
  // Return placeholder for undefined, null, or empty URLs
  if (!url || url.trim() === '') {
    return DEFAULT_PLACEHOLDER;
  } else return url;

};

/**
 * Interface for product image objects
 */
export interface ProductImage {
  id: string;
  url: string;
  is_primary: boolean;
  filename?: string;
  sort_order?: number;
}

/**
 * Get the primary image URL from a product's images array
 * @param images Array of product images
 * @param fallbackUrl Optional fallback URL if no images are found
 * @returns URL of the primary image or fallback
 */
export const getPrimaryImageUrl = (images?: ProductImage[], fallbackUrl?: string): string => {
  if (!images || images.length === 0) {
    return fallbackUrl || DEFAULT_PLACEHOLDER;
  }

  // Find the primary image or use the first image
  const imageUrl = images.find(img => img.is_primary)?.url || images[0]?.url;

  // Format the URL before returning it
  return formatImageUrl(imageUrl || fallbackUrl || DEFAULT_PLACEHOLDER);
};