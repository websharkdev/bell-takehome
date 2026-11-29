import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProductsService } from '../products/products.service';
import type { ProductItem } from '@bell/shared';

/**
 * Process-global, in-memory wishlist. Stores only product ids (insertion
 * order preserved by `Set`) and resolves them through ProductsService.
 */
@Injectable()
export class WishlistService {
  private readonly productIds = new Set<number>();

  constructor(private readonly productsService: ProductsService) {}

  list(): ProductItem[] {
    return [...this.productIds]
      .map((id) => this.productsService.findById(id))
      .filter((product): product is ProductItem => product !== undefined);
  }

  add(productId: number): ProductItem {
    const product = this.productsService.findById(productId);
    if (!product) {
      throw new NotFoundException(`Product ${productId} not found`);
    }
    if (this.productIds.has(productId)) {
      throw new ConflictException(
        `Product ${productId} is already in the wishlist`,
      );
    }
    this.productIds.add(productId);
    return product;
  }

  remove(productId: number): void {
    if (!this.productIds.delete(productId)) {
      throw new NotFoundException(
        `Product ${productId} is not in the wishlist`,
      );
    }
  }
}
