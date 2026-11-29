import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { API_PATHS } from '@bell/shared';
import { ProductDto, ProductListDto } from '../products/dto/product.dto';
import { AddToWishlistDto } from './dto/add-to-wishlist.dto';
import { WishlistService } from './wishlist.service';

@ApiTags('Wishlist')
@Controller(API_PATHS.wishlist)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  @ApiOperation({
    summary: 'List wishlist products in the order they were added',
  })
  @ApiOkResponse({ description: 'Wishlist products', type: ProductListDto })
  list(): ProductListDto {
    return { products: this.wishlistService.list() };
  }

  @Post()
  @ApiOperation({ summary: 'Add a product to the wishlist' })
  @ApiCreatedResponse({ description: 'The added product', type: ProductDto })
  @ApiBadRequestResponse({
    description: 'Missing or invalid productId, or unknown body fields',
  })
  @ApiNotFoundResponse({ description: 'Product does not exist' })
  @ApiConflictResponse({ description: 'Product is already in the wishlist' })
  add(@Body() body: AddToWishlistDto): ProductDto {
    return this.wishlistService.add(body.productId);
  }

  @Delete(':productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a product from the wishlist' })
  @ApiNoContentResponse({ description: 'Removed' })
  @ApiBadRequestResponse({ description: 'productId is not an integer' })
  @ApiNotFoundResponse({ description: 'Product is not in the wishlist' })
  remove(@Param('productId', ParseIntPipe) productId: number): void {
    this.wishlistService.remove(productId);
  }
}
