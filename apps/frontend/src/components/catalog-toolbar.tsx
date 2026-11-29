import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import {
  CATALOG_SORTS,
  isCatalogSort,
  type CatalogSort,
} from '../catalog-sort';

type CatalogToolbarProps = {
  searchInput: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  sort: CatalogSort;
  onSortChange: (sort: CatalogSort) => void;
};

const fieldSx = { '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } };

const CatalogToolbar = ({
  searchInput,
  onSearchChange,
  onClearSearch,
  sort,
  onSortChange,
}: CatalogToolbarProps) => (
  <Stack
    direction={{ xs: 'column', sm: 'row' }}
    sx={{ gap: 1.5, width: { xs: '100%', md: 'auto' } }}
  >
    <TextField
      type="search"
      size="small"
      placeholder="Search products"
      value={searchInput}
      onChange={(event) => onSearchChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClearSearch();
      }}
      sx={{ ...fieldSx, width: { xs: '100%', sm: 280 } }}
      slotProps={{
        htmlInput: { 'aria-label': 'Search products' },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: searchInput ? (
            <InputAdornment position="end">
              <IconButton
                size="small"
                edge="end"
                aria-label="Clear search"
                onClick={onClearSearch}
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : undefined,
        },
      }}
    />
    <TextField
      select
      size="small"
      label="Sort by"
      value={sort}
      onChange={(event) => {
        if (isCatalogSort(event.target.value)) onSortChange(event.target.value);
      }}
      sx={{ ...fieldSx, minWidth: 190 }}
    >
      {Object.entries(CATALOG_SORTS).map(([value, label]) => (
        <MenuItem key={value} value={value}>
          {label}
        </MenuItem>
      ))}
    </TextField>
  </Stack>
);

export default CatalogToolbar;
