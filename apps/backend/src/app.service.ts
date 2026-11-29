import { Injectable } from '@nestjs/common';
import products from './data/products.json';
import { type ProductItem } from './types';

@Injectable()
export class AppService {
  getStoreName(): { name: string } {
    return { name: 'The Tech Library' };
  }


  getProducts(): { products: ProductItem[] } {
    return { products: products as ProductItem[] };
  }
}
