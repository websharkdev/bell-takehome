import type { ProductType } from '@bell/shared';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import { useProductTypes } from '../hooks/use-products';

type ProductTypeFilterProps = {
  value: ProductType | undefined;
  onChange: (type: ProductType | undefined) => void;
};

type FilterChipProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
};

const FilterChip = ({ label, selected, onClick }: FilterChipProps) => (
  <Chip
    label={label}
    clickable
    onClick={onClick}
    aria-pressed={selected}
    color={selected ? 'primary' : 'default'}
    variant={selected ? 'filled' : 'outlined'}
    sx={{
      height: 36,
      px: 0.5,
      borderRadius: 999,
      fontWeight: 600,
      fontSize: '0.875rem',
      ...(!selected && {
        bgcolor: 'background.paper',
        borderColor: 'divider',
        color: 'text.primary',
      }),
    }}
  />
);

/**
 * "All" plus one chip per type the API reports. Independent chips with a gap
 * instead of a ToggleButtonGroup, so there are no shared borders to collapse.
 */
const ProductTypeFilter = ({ value, onChange }: ProductTypeFilterProps) => {
  const { data: types = [], error } = useProductTypes();

  return (
    <Stack sx={{ gap: 1.5 }}>
      <Stack
        role="group"
        aria-label="Filter by product type"
        direction="row"
        sx={{ flexWrap: 'wrap', gap: 1 }}
      >
        <FilterChip
          label="All"
          selected={value === undefined}
          onClick={() => onChange(undefined)}
        />
        {types.map((type) => (
          <FilterChip
            key={type}
            label={type}
            selected={value === type}
            onClick={() => onChange(type)}
          />
        ))}
      </Stack>
      {error && (
        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          Could not load product types: {error.message}
        </Alert>
      )}
    </Stack>
  );
};

export default ProductTypeFilter;
