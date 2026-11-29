import type { ProductItem, ProductListResponse } from '@bell/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import {
  addToWishlist,
  ApiError,
  fetchWishlist,
  removeFromWishlist,
} from '../api/client';
import { queryKeys } from '../api/query-keys';
import { useNotify } from '../notifications';

/** The server-side wishlist: the single source of truth for favorites. */
export function useWishlist() {
  const query = useQuery({
    queryKey: queryKeys.wishlist,
    queryFn: fetchWishlist,
  });

  const products = useMemo(() => query.data?.products ?? [], [query.data]);
  const ids = useMemo(
    () => new Set(products.map((product) => product.id)),
    [products],
  );

  return {
    ...query,
    products,
    count: products.length,
    isFavorite: (productId: number) => ids.has(productId),
  };
}

type WishlistAction = 'add' | 'remove';

function describeError(
  error: unknown,
  action: WishlistAction,
  product: ProductItem,
): { message: string; severity: 'error' | 'info' } {
  if (error instanceof ApiError) {
    if (action === 'add' && error.status === 409) {
      return {
        message: `${product.name} is already in your wishlist`,
        severity: 'info',
      };
    }
    if (action === 'remove' && error.status === 404) {
      return {
        message: `${product.name} was already removed from your wishlist`,
        severity: 'info',
      };
    }
  }
  const reason = error instanceof Error ? error.message : 'Unexpected error';
  const verb = action === 'add' ? 'add' : 'remove';
  return {
    message: `Could not ${verb} ${product.name}: ${reason}`,
    severity: 'error',
  };
}

/**
 * Add/remove one product on the server wishlist. Errors are surfaced as
 * notifications; 409/404 mean the local view was stale, so the list is
 * refetched either way.
 */
export function useWishlistToggle(product: ProductItem) {
  const queryClient = useQueryClient();
  const notify = useNotify();
  const { isFavorite } = useWishlist();
  const favorited = isFavorite(product.id);

  const mutation = useMutation({
    mutationFn: async (action: WishlistAction) => {
      if (action === 'add') {
        await addToWishlist(product.id);
      } else {
        await removeFromWishlist(product.id);
      }
    },
    onSuccess: (_data, action) => {
      queryClient.setQueryData<ProductListResponse>(
        queryKeys.wishlist,
        (previous) => {
          const products = previous?.products ?? [];
          return {
            products:
              action === 'add'
                ? [...products, product]
                : products.filter((item) => item.id !== product.id),
          };
        },
      );
    },
    onError: (error, action) => {
      const { message, severity } = describeError(error, action, product);
      notify(message, severity);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist }),
  });

  return {
    favorited,
    isPending: mutation.isPending,
    toggle: () => mutation.mutate(favorited ? 'remove' : 'add'),
    remove: () => mutation.mutate('remove'),
  };
}
