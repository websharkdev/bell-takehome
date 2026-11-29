import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import RemoveIcon from '@mui/icons-material/Remove';
import RemoveShoppingCartOutlinedIcon from '@mui/icons-material/RemoveShoppingCartOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import type { ProductItem } from '@bell/shared';
import { useProducts } from '../hooks/use-products';
import { useShop } from '../shop-context';

type CartDrawerProps = {
  open: boolean;
  onClose: () => void;
};

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const CartDrawer = ({ open, onClose }: CartDrawerProps) => {
  const { cartQuantities, cartCount, addToCart, removeFromCart, clearCart } =
    useShop();

  // The cart stores ids only; resolve them against the full (unfiltered) catalog.
  const { data } = useProducts();

  const cartItems = useMemo(() => {
    const products = data?.products ?? [];
    const byId = new Map(products.map((product) => [product.id, product]));

    return Array.from(cartQuantities.entries())
      .map(([productId, quantity]) => {
        const product = byId.get(productId);
        if (!product || quantity <= 0) return null;
        return { product, quantity };
      })
      .filter(
        (item): item is { product: ProductItem; quantity: number } =>
          item !== null,
      );
  }, [cartQuantities, data?.products]);

  const total = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
      ),
    [cartItems],
  );

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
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
              Cart
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {cartCount === 0
                ? 'No items yet'
                : `${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            </Typography>
          </Box>
          <IconButton aria-label="Close cart" onClick={onClose} edge="end">
            <CloseIcon />
          </IconButton>
        </Stack>
      </Box>

      <Divider />

      <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2 }}>
        {cartItems.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ py: 4, textAlign: 'center' }}
          >
            Add products from the catalog to see them here.
          </Typography>
        ) : (
          <Stack spacing={2}>
            {cartItems.map(({ product, quantity }) => (
              <Stack
                key={product.id}
                direction="row"
                spacing={1.5}
                sx={{ alignItems: 'flex-start' }}
              >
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
                <Box sx={{ flex: 1, minWidth: 0 }}>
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
                    sx={{ mt: 0.25, fontVariantNumeric: 'tabular-nums' }}
                  >
                    {currency.format(product.price)}
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={0.5}
                    sx={{
                      alignItems: 'center',
                      mt: 1,
                      width: 'fit-content',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 2,
                      px: 0.25,
                    }}
                  >
                    <IconButton
                      size="small"
                      aria-label={`Increase ${product.name} quantity`}
                      onClick={() => addToCart(product.id)}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                    <Typography
                      component="span"
                      sx={{
                        minWidth: 20,
                        textAlign: 'center',
                        fontWeight: 700,
                        fontVariantNumeric: 'tabular-nums',
                        fontSize: '0.875rem',
                      }}
                    >
                      {quantity}
                    </Typography>
                    <IconButton
                      size="small"
                      aria-label={`Decrease ${product.name} quantity`}
                      onClick={() => removeFromCart(product.id)}
                    >
                      <RemoveIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Box>
              </Stack>
            ))}
          </Stack>
        )}
      </Box>

      {cartItems.length > 0 && (
        <>
          <Divider />
          <Stack sx={{ px: 3, py: 2.5, gap: 1.5 }}>
            <Stack
              direction="row"
              sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}
            >
              <Typography variant="body2" color="text.secondary">
                Subtotal
              </Typography>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
              >
                {currency.format(total)}
              </Typography>
            </Stack>
            <Button
              variant="text"
              color="inherit"
              size="small"
              startIcon={<RemoveShoppingCartOutlinedIcon />}
              onClick={clearCart}
              sx={{ alignSelf: 'flex-start', color: 'text.secondary' }}
            >
              Clear cart
            </Button>
          </Stack>
        </>
      )}
    </Drawer>
  );
};

export default CartDrawer;
