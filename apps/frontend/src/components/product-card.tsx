import AddIcon from '@mui/icons-material/Add';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RemoveIcon from '@mui/icons-material/Remove';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ProductItem } from '@bell/shared';
import { useWishlistToggle } from '../hooks/use-wishlist';
import { useShop } from '../shop-context';

type ProductCardProps = {
  product: ProductItem;
};

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart, removeFromCart, getCartQuantity } = useShop();
  const wishlist = useWishlistToggle(product);
  const favorited = wishlist.favorited;
  const cartQuantity = getCartQuantity(product.id);

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition:
          'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 3,
          '& .product-card-image': {
            transform: 'scale(1.04)',
          },
        },
      }}
    >
      <Box
        sx={{ position: 'relative', overflow: 'hidden', bgcolor: 'grey.100' }}
      >
        <CardMedia
          component="img"
          image={product.image}
          alt={product.name}
          className="product-card-image"
          sx={{
            aspectRatio: '4 / 3',
            objectFit: 'cover',
            transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        <IconButton
          aria-label={
            favorited
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={favorited}
          disabled={wishlist.isPending}
          onClick={wishlist.toggle}
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            bgcolor: 'rgba(255, 255, 255, 0.92)',
            boxShadow: 1,
            '&:hover': {
              bgcolor: '#FFFFFF',
            },
          }}
        >
          {favorited ? (
            <FavoriteIcon sx={{ color: 'error.main' }} />
          ) : (
            <FavoriteBorderIcon />
          )}
        </IconButton>
        <Chip
          label={product.type}
          size="small"
          sx={{
            position: 'absolute',
            left: 10,
            bottom: 10,
            bgcolor: 'rgba(15, 23, 42, 0.72)',
            color: '#FFFFFF',
            fontWeight: 600,
            backdropFilter: 'blur(6px)',
          }}
        />
      </Box>

      <CardContent
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
          pt: 2,
        }}
      >
        <Typography
          variant="h6"
          component="h2"
          sx={{
            fontSize: '1.05rem',
            lineHeight: 1.35,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: '2.7em',
          }}
        >
          {product.name}
        </Typography>

        <Box sx={{ flex: 1 }} />

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography
            component="p"
            variant="subtitle1"
            sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', m: 0 }}
          >
            {currency.format(product.price)}
          </Typography>
          <Box sx={{ flex: 1 }} />
          {cartQuantity > 0 ? (
            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                alignItems: 'center',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                px: 0.5,
                py: 0.25,
                bgcolor: 'background.paper',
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
                  minWidth: 24,
                  textAlign: 'center',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  fontSize: '0.9rem',
                }}
              >
                {cartQuantity}
              </Typography>
              <IconButton
                size="small"
                aria-label={`Decrease ${product.name} quantity`}
                onClick={() => removeFromCart(product.id)}
              >
                <RemoveIcon fontSize="small" />
              </IconButton>
            </Stack>
          ) : (
            <Button
              variant="contained"
              size="small"
              startIcon={<ShoppingCartOutlinedIcon />}
              onClick={() => addToCart(product.id)}
              aria-label={`Add ${product.name} to cart`}
            >
              Add
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
