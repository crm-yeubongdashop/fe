import { useGetOrderByIdQuery } from '../store/features/order/api';

/**
 * Custom hook for fetching a single order by ID
 * @param id The order ID to fetch
 * @param skip Whether to skip the query (optional)
 */
export const useOrderById = (id?: string, skip = false) => {
  const { data, isLoading, error, refetch } = useGetOrderByIdQuery(id || '', { 
    skip: skip || !id 
  });

  return {
    order: data,
    isLoading,
    error,
    refetch,
  };
}; 