import type { ProductItem } from '@bell/shared';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useWishlist, useWishlistToggle } from '../hooks/use-wishlist';
import { useShop } from '../shop-context';

type WishlistDrawerProps = {
  open: boolean;
  onClose: () => void;
};

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const WishlistRow = ({ product }: { product: ProductItem }) => {
  const { remove, isPending } = useWishlistToggle(product);
  const { addToCart } = useShop();

  return (
    <Stack direction="row" sx={{ gap: 1.5, alignItems: 'flex-start' }}>
      <Box
        component="img"
        src={product.image}
        alt={product.name}
        sx={{
          width: 64,
          height: 64,
          borderRadius: 1.5,
          objectFit: 'cover',
          bgcolor: 'grey.100',
          flexShrink: 0,
        }}
      />
      <Stack sx={{ flex: 1, minWidth: 0, gap: 1 }}>
        <Stack sx={{ gap: 0.25 }}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 650,
              lineHeight: 1.3,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.name}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {currency.format(product.price)}
          </Typography>
        </Stack>
        <Button
          variant="outlined"
          size="small"
          startIcon={<ShoppingCartOutlinedIcon />}
          onClick={() => addToCart(product.id)}
          aria-label={`Add ${product.name} to cart`}
          sx={{ alignSelf: 'flex-start' }}
        >
          Add to cart
        </Button>
      </Stack>
      <IconButton
        size="small"
        aria-label={`Remove ${product.name} from wishlist`}
        onClick={remove}
        disabled={isPending}
      >
        <DeleteOutlinedIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
};

const WishlistDrawer = ({ open, onClose }: WishlistDrawerProps) => {
  const { products, count, status, error } = useWishlist();

  const renderBody = () => {
    if (status === 'pending') {
      return (
        <Stack sx={{ alignItems: 'center', py: 4 }}>
          <CircularProgress size={28} aria-label="Loading wishlist" />
        </Stack>
      );
    }
    if (status === 'error') {
      return (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {error.message}
        </Alert>
      );
    }
    if (products.length === 0) {
      return (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ py: 4, textAlign: 'center' }}
        >
          Tap the heart on a product to save it here.
        </Typography>
      );
    }
    return (
      <Stack sx={{ gap: 2 }}>
        {products.map((product) => (
          <WishlistRow key={product.id} product={product} />
        ))}
      </Stack>
    );
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          'aria-label': 'Wishlist',
          sx: {
            width: 320,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          },
        },
      }}
    >
      <Box sx={{ px: 3, pt: 3, pb: 2 }}>
        <Stack
          direction="row"
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}
            >
              Wishlist
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {count === 0
                ? 'Nothing saved yet'
                : `${count} ${count === 1 ? 'item' : 'items'}`}
            </Typography>
          </Box>
          <IconButton aria-label="Close wishlist" onClick={onClose} edge="end">
            <CloseIcon />
          </IconButton>
        </Stack>
      </Box>

      <Divider />

      <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2 }}>{renderBody()}</Box>
    </Drawer>
  );
};

export default WishlistDrawer;
