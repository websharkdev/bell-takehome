import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  createHttpTestApp,
  postJson,
  type HttpTestApp,
} from '../testing/http-app';
import type { ProductItem } from '@bell/shared';
import { WishlistModule } from './wishlist.module';

describe('Wishlist HTTP API', () => {
  let http: HttpTestApp;

  // Fresh app per test: the wishlist is in-memory process state.
  beforeEach(async () => {
    http = await createHttpTestApp(WishlistModule);
  });

  afterEach(async () => {
    await http.close();
  });

  async function listIds(): Promise<number[]> {
    const res = await http.request('/api/wishlist');
    expect(res.status).toBe(200);
    const body: { products: ProductItem[] } = await res.json();
    return body.products.map((p) => p.id);
  }

  it('GET /api/wishlist starts empty', async () => {
    const res = await http.request('/api/wishlist');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ products: [] });
  });

  it('POST adds a product: 201 with the product, then it is listed', async () => {
    const res = await http.request('/api/wishlist', postJson({ productId: 2 }));
    expect(res.status).toBe(201);
    const product: ProductItem = await res.json();
    expect(product).toMatchObject({
      id: 2,
      name: 'JavaScript: The Good Parts',
      type: 'Books',
    });

    await http.request('/api/wishlist', postJson({ productId: 7 }));
    expect(await listIds()).toEqual([2, 7]);
  });

  it('POST a duplicate returns 409', async () => {
    await http.request('/api/wishlist', postJson({ productId: 1 }));
    const res = await http.request('/api/wishlist', postJson({ productId: 1 }));
    expect(res.status).toBe(409);
    expect(await listIds()).toEqual([1]);
  });

  it('POST an unknown product returns 404', async () => {
    const res = await http.request(
      '/api/wishlist',
      postJson({ productId: 999 }),
    );
    expect(res.status).toBe(404);
  });

  it.each([
    ['missing productId', {}],
    ['string productId', { productId: '1' }],
    ['non-integer productId', { productId: 1.5 }],
    ['zero productId', { productId: 0 }],
    ['unknown extra field', { productId: 1, note: 'x' }],
  ])('POST with %s returns 400', async (_label, body) => {
    const res = await http.request('/api/wishlist', postJson(body));
    expect(res.status).toBe(400);
    expect(await listIds()).toEqual([]);
  });

  it('DELETE removes the product with 204', async () => {
    await http.request('/api/wishlist', postJson({ productId: 1 }));
    await http.request('/api/wishlist', postJson({ productId: 3 }));

    const res = await http.request('/api/wishlist/1', { method: 'DELETE' });
    expect(res.status).toBe(204);
    expect(await res.text()).toBe('');
    expect(await listIds()).toEqual([3]);
  });

  it('DELETE a product not in the wishlist returns 404', async () => {
    const res = await http.request('/api/wishlist/1', { method: 'DELETE' });
    expect(res.status).toBe(404);
  });

  it('DELETE with a non-numeric id returns 400', async () => {
    const res = await http.request('/api/wishlist/abc', { method: 'DELETE' });
    expect(res.status).toBe(400);
  });
});
