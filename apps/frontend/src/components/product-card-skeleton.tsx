import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

const ProductCardSkeleton = () => (
  <Card
    sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}
  >
    <Skeleton
      variant="rectangular"
      animation="wave"
      sx={{ aspectRatio: '4 / 3', width: '100%' }}
    />
    <CardContent
      sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <Skeleton variant="rounded" width={72} height={22} />
      <Box>
        <Skeleton variant="text" width="88%" height={28} />
        <Skeleton variant="text" width="42%" height={28} />
      </Box>
      <Box sx={{ flex: 1 }} />
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Skeleton variant="text" width={64} height={32} />
        <Box sx={{ flex: 1 }} />
        <Skeleton variant="rounded" width={108} height={36} />
      </Stack>
    </CardContent>
  </Card>
);

export default ProductCardSkeleton;
