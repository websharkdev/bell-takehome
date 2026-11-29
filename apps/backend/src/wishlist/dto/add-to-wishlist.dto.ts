import { ApiProperty } from '@nestjs/swagger';
import type { AddToWishlistRequest } from '@bell/shared';
import { IsInt, Min } from 'class-validator';

export class AddToWishlistDto implements AddToWishlistRequest {
  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  productId!: number;
}
