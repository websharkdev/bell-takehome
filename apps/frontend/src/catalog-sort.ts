import type { ProductItem } from '@bell/shared';

export const CATALOG_SORTS = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  'name-asc': 'Name: A to Z',
} as const;

export type CatalogSort = keyof typeof CATALOG_SORTS;

export const CATALOG_SORT_KEYS = Object.keys(CATALOG_SORTS) as CatalogSort[];

export const DEFAULT_SORT: CatalogSort = 'featured';

export function isCatalogSort(value: string): value is CatalogSort {
  return (CATALOG_SORT_KEYS as string[]).includes(value);
}

const comparators: Record<
  CatalogSort,
  ((a: ProductItem, b: ProductItem) => number) | null
> = {
  featured: null,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  'name-asc': (a, b) => a.name.localeCompare(b.name),
};

/** Client-side ordering; "featured" keeps the catalog order from the API. */
export function sortProducts(
  products: readonly ProductItem[],
  sort: CatalogSort,
): ProductItem[] {
  const compare = comparators[sort];
  return compare ? [...products].sort(compare) : [...products];
}
