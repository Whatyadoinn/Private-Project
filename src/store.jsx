import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS, findProduct } from "./data/products";

const ShopContext = createContext(null);

const readStore = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const FREE_SHIPPING_THRESHOLD = 2500;
export const SHIPPING_FEE = 149;
export const PROMO_CODES = { ZARMAHE10: 0.1, FIRSTLIGHT: 0.15 };

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => readStore("zarmahe_cart", []));
  const [wishlist, setWishlist] = useState(() => readStore("zarmahe_wishlist", []));
  const [user, setUser] = useState(() => readStore("zarmahe_user", null));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    localStorage.setItem("zarmahe_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("zarmahe_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user) localStorage.setItem("zarmahe_user", JSON.stringify(user));
    else localStorage.removeItem("zarmahe_user");
  }, [user]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const toast = useCallback((message) => {
    const id = ++toastId.current;
    setToasts((list) => [...list, { id, message }]);
    setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const addToCart = useCallback(
    (id, size = "Default", qty = 1, openDrawer = true) => {
      const product = findProduct(id);
      if (!product) return;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.id === id && i.size === size);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: Math.min(next[idx].qty + qty, 9) };
          return next;
        }
        return [...prev, { id, size, qty }];
      });
      toast(`${product.name} added to your bag`);
      if (openDrawer) setDrawerOpen(true);
    },
    [toast]
  );

  const updateQty = useCallback((id, size, qty) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => !(i.id === id && i.size === size))
        : prev.map((i) => (i.id === id && i.size === size ? { ...i, qty: Math.min(qty, 9) } : i))
    );
  }, []);

  const removeItem = useCallback((id, size) => {
    setCart((prev) => prev.filter((i) => !(i.id === id && i.size === size)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const signUp = useCallback(({ name, email }) => {
    const accounts = readStore("zarmahe_accounts", {});
    accounts[email.toLowerCase()] = name;
    localStorage.setItem("zarmahe_accounts", JSON.stringify(accounts));
    setUser({ name, email });
  }, []);

  const signIn = useCallback(({ email }) => {
    const accounts = readStore("zarmahe_accounts", {});
    const saved = accounts[email.toLowerCase()];
    const name =
      saved ||
      email
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
    setUser({ name, email });
  }, []);

  const signOut = useCallback(() => setUser(null), []);

  const toggleWishlist = useCallback(
    (id) => {
      const product = findProduct(id);
      setWishlist((prev) => {
        const has = prev.includes(id);
        toast(has ? `${product?.name || "Piece"} removed from wishlist` : `${product?.name || "Piece"} saved to wishlist`);
        return has ? prev.filter((w) => w !== id) : [...prev, id];
      });
    },
    [toast]
  );

  const items = useMemo(
    () =>
      cart
        .map((entry) => {
          const product = findProduct(entry.id);
          return product ? { ...entry, product, lineTotal: product.price * entry.qty } : null;
        })
        .filter(Boolean),
    [cart]
  );

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.lineTotal, 0), [items]);
  const count = useMemo(() => cart.reduce((sum, i) => sum + i.qty, 0), [cart]);

  const value = useMemo(
    () => ({
      cart,
      items,
      count,
      subtotal,
      wishlist,
      user,
      signIn,
      signUp,
      signOut,
      addToCart,
      updateQty,
      removeItem,
      clearCart,
      toggleWishlist,
      drawerOpen,
      setDrawerOpen,
      toasts,
      toast,
      allProducts: PRODUCTS,
    }),
    [cart, items, count, subtotal, wishlist, user, signIn, signUp, signOut, addToCart, updateQty, removeItem, clearCart, toggleWishlist, drawerOpen, toasts, toast]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
