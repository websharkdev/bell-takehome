import type { ProductsQuery } from '@bell/shared';

export const queryKeys = {
  storeName: ['store-name'] as const,
  products: ({ type, search }: ProductsQuery = {}) =>
    ['products', { type: type ?? null, search: search ?? null }] as const,
  productTypes: ['product-types'] as const,
  wishlist: ['wishlist'] as const,
};
