import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsModule } from './products/products.module';
import { WishlistModule } from './wishlist/wishlist.module';

@Module({
  imports: [ProductsModule, WishlistModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
