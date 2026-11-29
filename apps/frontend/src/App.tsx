import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import AppBar from '@mui/material/AppBar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchStoreName } from './api/client';
import { queryKeys } from './api/query-keys';
import CartDrawer from './components/cart-drawer';
import ProductList from './components/product-list';
import WishlistDrawer from './components/wishlist-drawer';
import { useWishlist } from './hooks/use-wishlist';
import { useShop } from './shop-context';

function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  const { cartCount } = useShop();
  const { count: wishlistCount } = useWishlist();
  const {
    data: storeName,
    status,
    error,
  } = useQuery({
    queryKey: queryKeys.storeName,
    queryFn: fetchStoreName,
  });

  const title =
    status === 'pending'
      ? 'Loading…'
      : status === 'error'
        ? `Error: ${error.message}`
        : (storeName?.name ?? 'The Tech Library');

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ gap: 1 }}>
          <Typography
            variant="h6"
            component="h1"
            sx={{ flexGrow: 1, fontWeight: 700, letterSpacing: '-0.02em' }}
          >
            {title}
          </Typography>

          <IconButton
            aria-label={`${wishlistCount} items in wishlist`}
            onClick={() => setWishlistOpen(true)}
            color="inherit"
          >
            <Badge badgeContent={wishlistCount} color="error" max={99}>
              <FavoriteBorderIcon />
            </Badge>
          </IconButton>

          <IconButton
            aria-label={`${cartCount} items in cart`}
            onClick={() => setCartOpen(true)}
            color="inherit"
          >
            <Badge badgeContent={cartCount} color="primary" max={99}>
              <ShoppingCartOutlinedIcon />
            </Badge>
          </IconButton>
        </Toolbar>
      </AppBar>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
      />

      <Container component="main" sx={{ flex: 1, py: { xs: 3, md: 4 } }}>
        <ProductList />
      </Container>
    </Box>
  );
}

export default App;
