import { useState, useEffect } from 'react';
import { Product } from '../components/products/product-detail/types';

interface UseProductByIdOptions {
  skip?: boolean;
}

interface UseProductByIdResult {
  data: Product | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
}

/**
 * Hook to fetch a product by ID
 * @param id Product ID to fetch
 * @param options Options for the hook
 * @returns Object containing the product data, loading state, and error state
 */
export const useProductById = (id: string, options: UseProductByIdOptions = {}): UseProductByIdResult => {
  const { skip = false } = options;
  
  const [data, setData] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!skip);
  const [isError, setIsError] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  
  useEffect(() => {
    if (skip) {
      setIsLoading(false);
      return;
    }
    
    const fetchProduct = async () => {
      setIsLoading(true);
      setIsError(false);
      setError(null);
      
      try {
        // In a real app, this would be an API call
        // For now, we'll simulate loading the product data
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock data for UI development
        const mockProduct: Product = {
          id: '1',
          name: 'Nike Air Max 270',
          description: 'The Nike Air Max 270 delivers a plush ride for everyday wear.',
          sku: 'NKE-AM270-001',
          category: 'Running',
          image_url: 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/skwgyqrbfzhu6uyeh0gg/air-max-270-shoes-2V5C4p.png',
          inventories: [
            {
              id: '101',
              product_id: '1',
              size: '8',
              color: 'Black',
              quantity: 15,
              location: 'Warehouse A',
              created_at: '2023-01-01T12:00:00Z',
              updated_at: '2023-01-01T12:00:00Z'
            },
            {
              id: '102',
              product_id: '1',
              size: '9',
              color: 'Black',
              quantity: 10,
              location: 'Warehouse A',
              created_at: '2023-01-01T12:00:00Z',
              updated_at: '2023-01-01T12:00:00Z'
            },
            {
              id: '103',
              product_id: '1',
              size: '10',
              color: 'White',
              quantity: 8,
              location: 'Warehouse B',
              created_at: '2023-01-01T12:00:00Z',
              updated_at: '2023-01-01T12:00:00Z'
            }
          ],
          prices: [
            {
              id: '201',
              product_id: '1',
              price: 150,
              currency: 'USD',
              start_date: '2023-01-01T00:00:00Z',
              end_date: null,
              created_at: '2023-01-01T12:00:00Z',
              updated_at: '2023-01-01T12:00:00Z'
            },
            {
              id: '202',
              product_id: '1',
              price: 130,
              currency: 'USD',
              start_date: '2022-10-01T00:00:00Z',
              end_date: '2022-12-31T23:59:59Z',
              created_at: '2023-01-01T12:00:00Z',
              updated_at: '2023-01-01T12:00:00Z'
            }
          ],
          images: [
            {
              id: '301',
              product_id: '1',
              url: 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/skwgyqrbfzhu6uyeh0gg/air-max-270-shoes-2V5C4p.png',
              filename: 'air-max-270-1.png',
              is_primary: true,
              sort_order: 0,
              created_at: '2023-01-01T12:00:00Z',
              updated_at: '2023-01-01T12:00:00Z'
            },
            {
              id: '302',
              product_id: '1',
              url: 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/qgbwhahgajhjwycbdskj/air-max-270-shoes-2V5C4p.png',
              filename: 'air-max-270-2.png',
              is_primary: false,
              sort_order: 1,
              created_at: '2023-01-01T12:00:00Z',
              updated_at: '2023-01-01T12:00:00Z'
            },
            {
              id: '303',
              product_id: '1',
              url: 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/xyqdyhtzrpobwfwb2vkl/air-max-270-shoes-2V5C4p.png',
              filename: 'air-max-270-3.png',
              is_primary: false,
              sort_order: 2,
              created_at: '2023-01-01T12:00:00Z',
              updated_at: '2023-01-01T12:00:00Z'
            }
          ],
          created_at: '2023-01-01T12:00:00Z',
          updated_at: '2023-01-01T12:00:00Z'
        };

        // Create a second mock product for the UUID in the URL
        const secondMockProduct: Product = {
          ...mockProduct,
          id: '4b20d815-b63a-4bdb-8695-6a9ee12cf5b9',
          name: 'Adidas Ultraboost',
          description: 'The Adidas Ultraboost delivers incredible energy return and comfort.',
          sku: 'ADS-UB-001',
          category: 'Running',
          image_url: 'https://assets.adidas.com/images/w_600,f_auto,q_auto/956b643d32b945b8a53eab0b00e11a1c_9366/Ultraboost_21_Shoes_Black_FY0378_01_standard.jpg'
        };
        
        // Check if the requested ID matches our mock data
        if (id === '1') {
          setData(mockProduct);
        } else if (id === '4b20d815-b63a-4bdb-8695-6a9ee12cf5b9') {
          setData(secondMockProduct);
        } else {
          // Simulate a 404 error
          throw new Error('Product not found');
        }
      } catch (err) {
        setIsError(true);
        setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchProduct();
  }, [id, skip]);
  
  return { data, isLoading, isError, error };
};