import { ApiProperty } from '@nestjs/swagger';
import {
  PRODUCT_TYPES,
  type ProductItem,
  type ProductListResponse,
  type ProductType,
} from '@bell/shared';

/** OpenAPI description of the shared `ProductItem`. */
export class ProductDto implements ProductItem {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Wireless Headphones' })
  name!: string;

  @ApiProperty({ enum: PRODUCT_TYPES, example: 'Electronics' })
  type!: ProductType;

  @ApiProperty({ example: 79.99 })
  price!: number;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-...' })
  image!: string;
}

/** `{ products: ProductItem[] }` envelope used by the catalog and the wishlist. */
export class ProductListDto implements ProductListResponse {
  @ApiProperty({ type: [ProductDto] })
  products!: ProductDto[];
}
