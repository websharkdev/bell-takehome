import { PRODUCT_TYPES } from '@bell/shared';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import products from '../data/products.json';
import { ProductsRepository } from './products.repository';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [ProductsRepository, ProductsService],
    }).compile();
    service = moduleRef.get(ProductsService);
  });

  it('returns every product when no filter is given', () => {
    expect(service.findAll()).toHaveLength(10);
    expect(service.findAll()).toEqual(products);
  });

  it('filters by type', () => {
    const books = service.findAll({ type: 'Books' });
    expect(books.map((p) => p.name)).toEqual([
      'JavaScript: The Good Parts',
      'Design Patterns',
      'Clean Code',
    ]);
  });

  it('searches names case-insensitively and trims the term', () => {
    expect(service.findAll({ search: '  HEAD ' }).map((p) => p.name)).toEqual([
      'Wireless Headphones',
    ]);
  });

  it('ignores a whitespace-only search', () => {
    expect(service.findAll({ search: '   ' })).toHaveLength(10);
  });

  it('combines type and search', () => {
    expect(
      service.findAll({ type: 'Electronics', search: 'o' }).map((p) => p.name),
    ).toEqual([
      'Wireless Headphones',
      'Mechanical Keyboard',
      'Portable Monitor',
    ]);
    expect(service.findAll({ type: 'Books', search: 'keyboard' })).toEqual([]);
  });

  it('finds a product by id', () => {
    expect(service.findById(2)?.name).toBe('JavaScript: The Good Parts');
    expect(service.findById(999)).toBeUndefined();
  });

  it('lists the unique types present in the data', () => {
    expect(service.getTypes()).toEqual(['Electronics', 'Books', 'Clothing']);
  });

  it('only contains types from the shared PRODUCT_TYPES domain', () => {
    for (const product of service.findAll()) {
      expect(PRODUCT_TYPES).toContain(product.type);
    }
  });
});
