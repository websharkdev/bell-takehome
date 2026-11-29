import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ProductType } from '@bell/shared';
import { ProductsService } from './products.service';

function assertSingleString(
  value: unknown,
  name: string,
): asserts value is string | undefined {
  if (value !== undefined && typeof value !== 'string') {
    throw new BadRequestException(`"${name}" must be a single string`);
  }
}

/** `?type=` must be one of the types present in the catalog. Absent or empty = no filter. */
@Injectable()
export class ProductTypePipe implements PipeTransform<
  unknown,
  ProductType | undefined
> {
  constructor(private readonly productsService: ProductsService) {}

  transform(value: unknown): ProductType | undefined {
    assertSingleString(value, 'type');
    if (!value) return undefined;

    if (!this.productsService.isKnownType(value)) {
      const allowed = this.productsService.getTypes().join(', ');
      throw new BadRequestException(
        `Unknown product type "${value}". Allowed values: ${allowed}`,
      );
    }
    return value;
  }
}

/** `?search=` is trimmed; empty or whitespace-only = no filter. */
@Injectable()
export class SearchQueryPipe implements PipeTransform<
  unknown,
  string | undefined
> {
  transform(value: unknown): string | undefined {
    assertSingleString(value, 'search');
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  }
}
