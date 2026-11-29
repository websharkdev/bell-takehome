import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

/**
 * Client-side cart state. Favorites live on the server (see `useWishlist`).
 */
type ShopContextValue = {
  cartQuantities: ReadonlyMap<number, number>;
  cartCount: number;
  getCartQuantity: (productId: number) => number;
  addToCart: (productId: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cartQuantities, setCartQuantities] = useState<Map<number, number>>(
    () => new Map(),
  );

  const addToCart = useCallback((productId: number) => {
    setCartQuantities((prev) => {
      const next = new Map(prev);
      next.set(productId, (next.get(productId) ?? 0) + 1);
      return next;
    });
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCartQuantities((prev) => {
      const current = prev.get(productId) ?? 0;
      if (current <= 0) return prev;

      const next = new Map(prev);
      if (current === 1) {
        next.delete(productId);
      } else {
        next.set(productId, current - 1);
      }
      return next;
    });
  }, []);

  const clearCart = useCallback(() => setCartQuantities(new Map()), []);

  const value = useMemo<ShopContextValue>(() => {
    let cartCount = 0;
    for (const qty of cartQuantities.values()) {
      cartCount += qty;
    }

    return {
      cartQuantities,
      cartCount,
      getCartQuantity: (productId) => cartQuantities.get(productId) ?? 0,
      addToCart,
      removeFromCart,
      clearCart,
    };
  }, [cartQuantities, addToCart, removeFromCart, clearCart]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within ShopProvider');
  }
  return context;
}
