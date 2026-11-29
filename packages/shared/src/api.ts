import type { ProductItem, ProductType } from './product';

/** Global prefix of every API route, e.g. `/api/products`. */
export const API_PREFIX = 'api';

/** Route segments under {@link API_PREFIX}. */
export const API_PATHS = {
  storeName: 'store-name',
  products: 'products',
  productTypes: 'product-types',
  wishlist: 'wishlist',
} as const;

/** Path of one wishlist entry, relative to the API prefix. */
export function wishlistItemPath(productId: number): string {
  return `${API_PATHS.wishlist}/${productId}`;
}

/** `GET /api/store-name` */
export type StoreNameResponse = {
  name: string;
};

/** Query of `GET /api/products`. Both filters are optional and combine with AND. */
export type ProductsQuery = {
  type?: ProductType;
  search?: string;
};

/** `GET /api/products` and `GET /api/wishlist` */
export type ProductListResponse = {
  products: ProductItem[];
};

/** `GET /api/product-types`: the types present in the catalog, in catalog order. */
export type ProductTypesResponse = ProductType[];

/** Body of `POST /api/wishlist`. */
export type AddToWishlistRequest = {
  productId: number;
};

/** `POST /api/wishlist` responds 201 with the added product. */
export type AddToWishlistResponse = ProductItem;

/** Error body produced by Nest's built-in HTTP exceptions. */
export type ApiErrorResponse = {
  statusCode: number;
  message: string | string[];
  error?: string;
};
