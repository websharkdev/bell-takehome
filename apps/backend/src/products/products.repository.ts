import { Injectable } from '@nestjs/common';
import { isProductType, type ProductItem } from '@bell/shared';
import products from '../data/products.json';

type RawProduct = Omit<ProductItem, 'type'> & { type: string };

function toProductItem(raw: RawProduct): ProductItem {
  if (!isProductType(raw.type)) {
    throw new Error(
      `products.json: product ${raw.id} has unknown type "${raw.type}"`,
    );
  }
  return Object.freeze({ ...raw, type: raw.type });
}

/**
 * Read-only access to the product catalog, loaded once from
 * `data/products.json`. Types are checked against the shared PRODUCT_TYPES,
 * so a bad data file fails at startup instead of leaking into responses.
 */
@Injectable()
export class ProductsRepository {
  private readonly products: readonly ProductItem[] = Object.freeze(
    (products as RawProduct[]).map(toProductItem),
  );

  findAll(): readonly ProductItem[] {
    return this.products;
  }
}
