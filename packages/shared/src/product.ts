/**
 * Every product type the catalog domain knows about. The backend checks the
 * catalog data against this list at startup, and `GET /api/product-types`
 * returns the subset actually present in the data.
 */
export const PRODUCT_TYPES = ['Electronics', 'Books', 'Clothing'] as const;

export type ProductType = (typeof PRODUCT_TYPES)[number];

export type ProductItem = {
  id: number;
  name: string;
  type: ProductType;
  price: number;
  image: string;
};

export function isProductType(value: string): value is ProductType {
  return (PRODUCT_TYPES as readonly string[]).includes(value);
}
