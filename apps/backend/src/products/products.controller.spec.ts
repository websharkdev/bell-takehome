import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createHttpTestApp, type HttpTestApp } from '../testing/http-app';
import type { ProductItem } from '@bell/shared';
import { ProductsModule } from './products.module';

describe('Products HTTP API', () => {
  let http: HttpTestApp;

  beforeAll(async () => {
    http = await createHttpTestApp(ProductsModule);
  });

  afterAll(async () => {
    await http.close();
  });

  async function getProducts(
    query = '',
  ): Promise<{ status: number; body: { products: ProductItem[] } }> {
    const res = await http.request(`/api/products${query}`);
    return { status: res.status, body: await res.json() };
  }

  it('GET /api/products returns all 10 products in an envelope', async () => {
    const { status, body } = await getProducts();
    expect(status).toBe(200);
    expect(body.products).toHaveLength(10);
  });

  it('GET /api/products?type=Books returns only books', async () => {
    const { status, body } = await getProducts('?type=Books');
    expect(status).toBe(200);
    expect(body.products).toHaveLength(3);
    expect(body.products.every((p) => p.type === 'Books')).toBe(true);
  });

  it('rejects an unknown type with 400 listing the allowed values', async () => {
    const res = await http.request('/api/products?type=Toys');
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.message).toContain('Toys');
    expect(body.message).toContain('Electronics, Books, Clothing');
  });

  it('rejects a repeated type param with 400', async () => {
    const res = await http.request('/api/products?type=Books&type=Clothing');
    expect(res.status).toBe(400);
  });

  it('search is case-insensitive', async () => {
    const { status, body } = await getProducts('?search=HeAd');
    expect(status).toBe(200);
    expect(body.products.map((p) => p.name)).toEqual(['Wireless Headphones']);
  });

  it('treats an empty search as no filter', async () => {
    const { body } = await getProducts('?search=%20%20');
    expect(body.products).toHaveLength(10);
  });

  it('combines type and search', async () => {
    const { body } = await getProducts('?type=Clothing&search=jacket');
    expect(body.products.map((p) => p.name)).toEqual(['Denim Jacket']);
  });

  it('GET /api/product-types returns the types present in the data', async () => {
    const res = await http.request('/api/product-types');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(['Electronics', 'Books', 'Clothing']);
  });
});
