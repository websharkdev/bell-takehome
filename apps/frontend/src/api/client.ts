import {
  API_PATHS,
  wishlistItemPath,
  type AddToWishlistRequest,
  type AddToWishlistResponse,
  type ApiErrorResponse,
  type ProductListResponse,
  type ProductsQuery,
  type ProductTypesResponse,
  type StoreNameResponse,
} from '@bell/shared';
import { API_BASE_URL } from '../constants';

/** A non-2xx response from the API, carrying the HTTP status and server message. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function isApiErrorResponse(body: unknown): body is ApiErrorResponse {
  return typeof body === 'object' && body !== null && 'message' in body;
}

async function toApiError(res: Response, fallback: string): Promise<ApiError> {
  const body: unknown = await res.json().catch(() => undefined);
  if (isApiErrorResponse(body)) {
    const message = Array.isArray(body.message)
      ? body.message.join(', ')
      : body.message;
    return new ApiError(res.status, message);
  }
  return new ApiError(res.status, `${fallback} (${res.status})`);
}

async function request(
  path: string,
  fallbackError: string,
  init?: RequestInit,
): Promise<Response> {
  const url = `${API_BASE_URL}/${path}`;
  const res = await (init ? fetch(url, init) : fetch(url));
  if (!res.ok) {
    throw await toApiError(res, fallbackError);
  }
  return res;
}

async function getJson<T>(path: string, fallbackError: string): Promise<T> {
  const res = await request(path, fallbackError);
  return (await res.json()) as T;
}

export function fetchStoreName(): Promise<StoreNameResponse> {
  return getJson(API_PATHS.storeName, 'Failed to load store name');
}

/** `GET /api/products`; unset or blank filters are left out of the URL. */
export function fetchProducts({
  type,
  search,
}: ProductsQuery = {}): Promise<ProductListResponse> {
  const params = new URLSearchParams();
  if (type) params.set('type', type);
  const term = search?.trim();
  if (term) params.set('search', term);
  const query = params.size > 0 ? `?${params}` : '';
  return getJson(`${API_PATHS.products}${query}`, 'Failed to load products');
}

export function fetchProductTypes(): Promise<ProductTypesResponse> {
  return getJson(API_PATHS.productTypes, 'Failed to load product types');
}

export function fetchWishlist(): Promise<ProductListResponse> {
  return getJson(API_PATHS.wishlist, 'Failed to load wishlist');
}

export async function addToWishlist(
  productId: number,
): Promise<AddToWishlistResponse> {
  const body: AddToWishlistRequest = { productId };
  const res = await request(API_PATHS.wishlist, 'Failed to add to wishlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return (await res.json()) as AddToWishlistResponse;
}

export async function removeFromWishlist(productId: number): Promise<void> {
  await request(wishlistItemPath(productId), 'Failed to remove from wishlist', {
    method: 'DELETE',
  });
}
