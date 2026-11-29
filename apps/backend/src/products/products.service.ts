import { Injectable } from '@nestjs/common';
import type {
  ProductItem,
  ProductsQuery,
  ProductType,
  ProductTypesResponse,
} from '@bell/shared';
import { ProductsRepository } from './products.repository';

@Injectable()
export class ProductsService {
  constructor(private readonly repository: ProductsRepository) {}

  findAll({ type, search }: ProductsQuery = {}): ProductItem[] {
    const needle = search?.trim().toLowerCase();

    return this.repository
      .findAll()
      .filter((product) => !type || product.type === type)
      .filter(
        (product) => !needle || product.name.toLowerCase().includes(needle),
      );
  }

  findById(id: number): ProductItem | undefined {
    return this.repository.findAll().find((product) => product.id === id);
  }

  /** Unique product types, in order of first appearance in the catalog. */
  getTypes(): ProductTypesResponse {
    return [
      ...new Set(this.repository.findAll().map((product) => product.type)),
    ];
  }

  /** Narrows to a type that is actually present in the catalog. */
  isKnownType(type: string): type is ProductType {
    return (this.getTypes() as string[]).includes(type);
  }
}
