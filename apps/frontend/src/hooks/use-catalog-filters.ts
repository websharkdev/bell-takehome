import { PRODUCT_TYPES, type ProductType } from '@bell/shared';
import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CATALOG_SORT_KEYS,
  DEFAULT_SORT,
  type CatalogSort,
} from '../catalog-sort';

export const SEARCH_DEBOUNCE_MS = 300;

/**
 * URL search params of the catalog. Defaults are dropped from the URL
 * (nuqs v2 `clearOnDefault`), and unknown values parse back to the default.
 */
const catalogSearchParams = {
  type: parseAsStringLiteral(PRODUCT_TYPES),
  search: parseAsString.withDefault(''),
  sort: parseAsStringLiteral(CATALOG_SORT_KEYS).withDefault(DEFAULT_SORT),
};

/**
 * Catalog filter state backed by the URL (`?type=&search=&sort=`) via nuqs.
 *
 * `searchInput` is what the user is typing; `search` is the committed,
 * trimmed term in the URL that drives the API request. Typing commits after
 * {@link SEARCH_DEBOUNCE_MS}; clearing commits immediately.
 */
export function useCatalogFilters() {
  const [params, setParams] = useQueryStates(catalogSearchParams, {
    history: 'replace',
  });
  const [searchInput, setSearchInput] = useState(params.search);
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const cancelPendingSearch = () => clearTimeout(debounceTimer.current);
  useEffect(() => cancelPendingSearch, []);

  const changeSearch = useCallback(
    (value: string) => {
      setSearchInput(value);
      cancelPendingSearch();
      const term = value.trim();
      if (!term) {
        void setParams({ search: null });
        return;
      }
      debounceTimer.current = setTimeout(
        () => void setParams({ search: term }),
        SEARCH_DEBOUNCE_MS,
      );
    },
    [setParams],
  );

  const type = params.type ?? undefined;
  const search = params.search || undefined;

  return {
    type,
    setType: (next: ProductType | undefined) =>
      void setParams({ type: next ?? null }),
    searchInput,
    setSearchInput: changeSearch,
    /** Trimmed, committed term to send to the API; undefined when blank. */
    search,
    sort: params.sort,
    setSort: (next: CatalogSort) => void setParams({ sort: next }),
    hasFilters: type !== undefined || search !== undefined,
    clearSearch: () => changeSearch(''),
    resetFilters: () => {
      cancelPendingSearch();
      setSearchInput('');
      void setParams({ type: null, search: null });
    },
  };
}
