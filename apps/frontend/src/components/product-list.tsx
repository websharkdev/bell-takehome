import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import { sortProducts } from '../catalog-sort';
import { useCatalogFilters } from '../hooks/use-catalog-filters';
import { useProducts } from '../hooks/use-products';
import CatalogEmptyState from './catalog-empty-state';
import CatalogToolbar from './catalog-toolbar';
import ProductCard from './product-card';
import ProductCardSkeleton from './product-card-skeleton';
import ProductTypeFilter from './product-type-filter';

const SKELETON_COUNT = 8;
const GRID_SIZE = { xs: 12, sm: 6, md: 4, lg: 3 } as const;

function describeResults(count: number, type?: string, search?: string) {
  const parts = [`${count} ${count === 1 ? 'item' : 'items'}`];
  if (type) parts.push(`in ${type}`);
  if (search) parts.push(`matching “${search}”`);
  return parts.join(' ');
}

const ProductList = () => {
  const filters = useCatalogFilters();
  const { type, search } = filters;
  const { data, status, error, isPlaceholderData } = useProducts({
    type,
    search,
  });

  const products = useMemo(
    () => sortProducts(data?.products ?? [], filters.sort),
    [data?.products, filters.sort],
  );

  const summary =
    status === 'pending'
      ? 'Loading products…'
      : isPlaceholderData
        ? 'Updating results…'
        : describeResults(products.length, type, search);

  const renderResults = () => {
    if (status === 'error') {
      return (
        <Alert
          severity="error"
          sx={{ borderRadius: 2 }}
          action={
            filters.hasFilters ? (
              <Button
                color="inherit"
                size="small"
                onClick={filters.resetFilters}
              >
                Reset filters
              </Button>
            ) : undefined
          }
        >
          {error.message}
        </Alert>
      );
    }

    if (status === 'success' && !isPlaceholderData && products.length === 0) {
      return (
        <CatalogEmptyState
          search={search}
          type={type}
          onClearSearch={filters.clearSearch}
          onShowAllTypes={() => filters.setType(undefined)}
        />
      );
    }

    return (
      <Box
        aria-busy={status === 'pending' || isPlaceholderData}
        sx={{
          opacity: isPlaceholderData ? 0.6 : 1,
          transition: 'opacity 160ms ease',
        }}
      >
        <Grid container spacing={2.5}>
          {status === 'pending'
            ? Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <Grid key={index} size={GRID_SIZE}>
                  <ProductCardSkeleton />
                </Grid>
              ))
            : products.map((product) => (
                <Grid key={product.id} size={GRID_SIZE}>
                  <ProductCard product={product} />
                </Grid>
              ))}
        </Grid>
      </Box>
    );
  };

  return (
    <Stack sx={{ gap: 3 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        sx={{
          gap: 2,
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', md: 'flex-end' },
        }}
      >
        <Stack sx={{ gap: 0.5 }}>
          <Typography
            variant="h5"
            component="h2"
            sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}
          >
            Catalog
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            role="status"
            aria-live="polite"
          >
            {summary}
          </Typography>
        </Stack>

        <CatalogToolbar
          searchInput={filters.searchInput}
          onSearchChange={filters.setSearchInput}
          onClearSearch={filters.clearSearch}
          sort={filters.sort}
          onSortChange={filters.setSort}
        />
      </Stack>

      <ProductTypeFilter value={type} onChange={filters.setType} />

      {renderResults()}
    </Stack>
  );
};

export default ProductList;
