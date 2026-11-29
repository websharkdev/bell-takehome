import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import {
  API_PATHS,
  PRODUCT_TYPES,
  type ProductType,
  type ProductTypesResponse,
} from '@bell/shared';
import { ProductListDto } from './dto/product.dto';
import { ProductTypePipe, SearchQueryPipe } from './product-query.pipes';
import { ProductsService } from './products.service';

@ApiTags('Products')
@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get(API_PATHS.products)
  @ApiOperation({
    summary: 'List products, optionally filtered by type and name search',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    description: 'Exact product type (see GET /api/product-types)',
    enum: PRODUCT_TYPES,
    example: 'Books',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description:
      'Case-insensitive substring match on the product name; trimmed, empty = ignored',
    example: 'head',
  })
  @ApiOkResponse({ description: 'Matching products', type: ProductListDto })
  @ApiBadRequestResponse({
    description: 'Unknown type, or a query param was repeated',
  })
  getProducts(
    @Query('type', ProductTypePipe) type?: ProductType,
    @Query('search', SearchQueryPipe) search?: string,
  ): ProductListDto {
    return { products: this.productsService.findAll({ type, search }) };
  }

  @Get(API_PATHS.productTypes)
  @ApiOperation({ summary: 'List the product types present in the catalog' })
  @ApiOkResponse({
    description: 'Unique product types',
    schema: {
      type: 'array',
      items: { type: 'string', enum: [...PRODUCT_TYPES] },
      example: ['Electronics', 'Books', 'Clothing'],
    },
  })
  getProductTypes(): ProductTypesResponse {
    return this.productsService.getTypes();
  }
}
