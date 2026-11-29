import type { ProductItem } from '@bell/shared';
import { vi } from 'vitest';

export const PRODUCTS: ProductItem[] = [
  {
    id: 1,
    name: 'Wireless Headphones',
    type: 'Electronics',
    price: 79.99,
    image: 'https://example.com/1.jpg',
  },
  {
    id: 2,
    name: 'JavaScript: The Good Parts',
    type: 'Books',
    price: 29.99,
    image: 'https://example.com/2.jpg',
  },
  {
    id: 4,
    name: 'Mechanical Keyboard',
    type: 'Electronics',
    price: 129.99,
    image: 'https://example.com/4.jpg',
  },
  {
    id: 3,
    name: 'Cotton T-Shirt',
    type: 'Clothing',
    price: 19.99,
    image: 'https://example.com/3.jpg',
  },
];

type FakeApiOptions = {
  wishlist?: number[];
  productTypes?: string[];
  /** Respond to POST /wishlist with this status instead of handling it. */
  addStatus?: number;
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const error = (status: number, message: string) =>
  json({ statusCode: status, message }, status);

/**
 * In-memory stand-in for the backend that follows the real API contract.
 * Installs itself as `globalThis.fetch` and returns the mock for assertions.
 */
export function installFakeApi(options: FakeApiOptions = {}) {
  const wishlist = new Set(options.wishlist ?? []);
  const productTypes = options.productTypes ?? [
    'Electronics',
    'Books',
    'Clothing',
  ];

  const handler = async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    const path = url.pathname.replace(/^\/api\//, '');
    const method = init?.method ?? 'GET';

    if (method === 'GET' && path === 'store-name') {
      return json({ name: 'The Tech Library' });
    }
    if (method === 'GET' && path === 'product-types') {
      return json(productTypes);
    }
    if (method === 'GET' && path === 'products') {
      const type = url.searchParams.get('type');
      if (type && !PRODUCTS.some((p) => p.type === type)) {
        return error(400, `Unknown product type "${type}"`);
      }
      const search = url.searchParams.get('search')?.trim().toLowerCase();
      return json({
        products: PRODUCTS.filter(
          (p) =>
            (!type || p.type === type) &&
            (!search || p.name.toLowerCase().includes(search)),
        ),
      });
    }
    if (method === 'GET' && path === 'wishlist') {
      return json({
        products: PRODUCTS.filter((p) => wishlist.has(p.id)),
      });
    }
    if (method === 'POST' && path === 'wishlist') {
      if (options.addStatus) {
        return error(options.addStatus, 'Rejected by test');
      }
      const { productId } = JSON.parse(String(init?.body)) as {
        productId: number;
      };
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return error(404, `Product ${productId} not found`);
      if (wishlist.has(productId)) {
        return error(409, `Product ${productId} is already in the wishlist`);
      }
      wishlist.add(productId);
      return json(product, 201);
    }
    const deleteMatch = /^wishlist\/(\d+)$/.exec(path);
    if (method === 'DELETE' && deleteMatch) {
      const id = Number(deleteMatch[1]);
      if (!wishlist.delete(id)) {
        return error(404, `Product ${id} is not in the wishlist`);
      }
      return new Response(null, { status: 204 });
    }
    return error(404, `No route for ${method} ${url.pathname}`);
  };

  const fetchMock = vi.fn(handler);
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}
