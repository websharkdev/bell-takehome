import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';
import { ProductItem } from './types';

@ApiTags('Store')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

    @Get('store-name')
    @ApiOperation({ summary: 'Get the store display name' })
    @ApiOkResponse({
      description: 'Store display name',
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'The Tech Library' },
        },
        required: ['name'],
      },
    })
    getStoreName(): { name: string } {
      return this.appService.getStoreName();
    }

    @Get('products')
    @ApiOperation({ summary: 'Get all products' })
    @ApiOkResponse({
      description: 'All products',
      schema: {
        type: 'object',
        properties: {
          products: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'number' },
                name: { type: 'string' },
                type: { type: 'string' },
                price: { type: 'number' },
                image: { type: 'string' },
              },
              required: ['id', 'name', 'type', 'price', 'image'],
            },
          },
        },
        required: ['products'],
      },
    })
    getProducts(): { products: ProductItem[] } {
      return this.appService.getProducts();
    }
}
