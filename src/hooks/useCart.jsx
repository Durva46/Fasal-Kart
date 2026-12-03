import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

const CART_STORAGE_KEY = 'fasalkart_cart_v1';
const ORDER_STORAGE_KEY = 'fasalkart_last_order_v1';

const DEFAULT_ITEMS = [
  {
    id: 'seed-wheat-1',
    name: 'HD-2967 Certified Wheat Seeds',
    category: 'Seeds',
    price: 1450,
    mrp: 1680,
    qty: 1,
    unit: '40 kg bag',
    seller: 'KisanBeej Gold FPO, Karnal',
    stock: 48,
    image:
      'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'fert-neem-1',
    name: 'Organic Neem-Coated Bio-Fertilizer',
    category: 'Fertilizers',
    price: 520,
    mrp: 640,
    qty: 1,
    unit: '25 kg bag',
    seller: 'DhartiPlus BioCare, Nagpur',
    stock: 75,
    image:
      'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=600&q=80',
  },
];

const CartContext = createContext(null);

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return DEFAULT_ITEMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_ITEMS;
  } catch {
    return DEFAULT_ITEMS;
  }
}

function readStoredOrder() {
  try {
    const raw = localStorage.getItem(ORDER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Provides persistent cart state (React Context + localStorage),
 * global Cart Drawer controls, and last order summary.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState(readStoredOrder);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    const qtyToAdd = Math.max(1, Number(quantity) || 1);
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const maxStock = product.stock ?? existing.stock ?? 99;
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, qty: Math.min(maxStock, item.qty + qtyToAdd) }
            : item
        );
      }
      return [...prev, { ...product, qty: qtyToAdd }];
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateQty = useCallback(
    (id, qty) => {
      if (qty <= 0) {
        removeItem(id);
        return;
      }
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const maxStock = item.stock ?? 99;
          return { ...item, qty: Math.min(maxStock, qty) };
        })
      );
    },
    [removeItem]
  );

  const clearCart = useCallback(() => setItems([]), []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(
    () => setIsDrawerOpen((prev) => !prev),
    []
  );

  const saveOrder = useCallback((orderData) => {
    setLastOrder(orderData);
    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orderData));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items]
  );

  const totalSavings = useMemo(
    () =>
      items.reduce((sum, item) => {
        const mrp = item.mrp && item.mrp > item.price ? item.mrp : item.price;
        return sum + (mrp - item.price) * item.qty;
      }, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      subtotal,
      totalSavings,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      lastOrder,
      saveOrder,
    }),
    [
      items,
      totalCount,
      subtotal,
      totalSavings,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      lastOrder,
      saveOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
