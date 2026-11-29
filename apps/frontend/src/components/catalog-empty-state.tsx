import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId } from 'react';

type CatalogEmptyStateProps = {
  search?: string;
  type?: string;
  onClearSearch: () => void;
  onShowAllTypes: () => void;
};

const CatalogEmptyState = ({
  search,
  type,
  onClearSearch,
  onShowAllTypes,
}: CatalogEmptyStateProps) => {
  const titleId = useId();
  const scope = [
    search ? `matching “${search}”` : null,
    type ? `in ${type}` : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Paper
      component="section"
      aria-labelledby={titleId}
      variant="outlined"
      sx={{
        py: 6,
        px: 3,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1.5,
        textAlign: 'center',
        borderStyle: 'dashed',
      }}
    >
      <SearchOffOutlinedIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
      <Typography id={titleId} variant="h6" component="p">
        No products match
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {scope
          ? `We couldn't find anything ${scope}.`
          : 'The catalog is empty right now.'}
      </Typography>
      <Stack
        direction="row"
        sx={{ gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}
      >
        {search && (
          <Button variant="contained" size="small" onClick={onClearSearch}>
            Clear search
          </Button>
        )}
        {type && (
          <Button variant="outlined" size="small" onClick={onShowAllTypes}>
            Show all types
          </Button>
        )}
      </Stack>
    </Paper>
  );
};

export default CatalogEmptyState;
