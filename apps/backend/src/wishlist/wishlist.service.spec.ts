import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProductsModule } from '../products/products.module';
import { WishlistService } from './wishlist.service';

describe('WishlistService', () => {
  let service: WishlistService;

  beforeEach(async () => {
    // A fresh module per test, so wishlist state never leaks between tests.
    const moduleRef = await Test.createTestingModule({
      imports: [ProductsModule],
      providers: [WishlistService],
    }).compile();
    service = moduleRef.get(WishlistService);
  });

  it('starts empty', () => {
    expect(service.list()).toEqual([]);
  });

  it('adds a product and lists full products in insertion order', () => {
    expect(service.add(5).name).toBe('Design Patterns');
    service.add(1);
    expect(service.list().map((p) => p.id)).toEqual([5, 1]);
  });

  it('rejects a duplicate with ConflictException', () => {
    service.add(1);
    expect(() => service.add(1)).toThrow(ConflictException);
  });

  it('rejects an unknown product with NotFoundException', () => {
    expect(() => service.add(999)).toThrow(NotFoundException);
  });

  it('removes a product', () => {
    service.add(1);
    service.add(2);
    service.remove(1);
    expect(service.list().map((p) => p.id)).toEqual([2]);
  });

  it('rejects removing a product that is not in the wishlist', () => {
    expect(() => service.remove(1)).toThrow(NotFoundException);
  });
});
