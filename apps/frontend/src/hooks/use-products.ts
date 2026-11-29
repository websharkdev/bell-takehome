import type { ProductsQuery } from '@bell/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchProducts, fetchProductTypes } from '../api/client';
import { queryKeys } from '../api/query-keys';

/** Catalog products filtered on the server; the full catalog with no filters. */
export function useProducts(query: ProductsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.products(query),
    queryFn: () => fetchProducts(query),
    placeholderData: keepPreviousData,
  });
}

export function useProductTypes() {
  return useQuery({
    queryKey: queryKeys.productTypes,
    queryFn: fetchProductTypes,
    staleTime: Infinity,
  });
}
