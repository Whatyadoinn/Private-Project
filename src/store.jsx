import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS, CATEGORIES } from "./data/products";
import { MARQUEE, PROMISES, TESTIMONIALS, VALUES } from "./data/content";

const ShopContext = createContext(null);

const readStore = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage can be full or blocked */
  }
};

function usePersistent(key, initial) {
  const [value, setValue] = useState(() => readStore(key, typeof initial === "function" ? initial() : initial));
  useEffect(() => {
    writeStore(key, value);
  }, [key, value]);
  return [value, setValue];
}

export const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

export const DEFAULT_SITE = {
  announcement: {
    line: "Flat 40% off on all jewellery",
    right: "Free shipping over ₹2,500",
    code: "",
    note: "",
  },
  marquee: MARQUEE,
  promises: PROMISES,
  testimonials: TESTIMONIALS,
  values: VALUES,
  promos: [
    { code: "ZARMAHE10", percent: 10 },
    { code: "FIRSTLIGHT", percent: 15 },
  ],
  freeShippingThreshold: 2500,
  shippingFee: 149,
};

export const DEFAULT_ADMIN = {
  name: "Store Admin",
  email: "admin@zarmahe.com",
  password: "admin123",
};

// This site shares an origin with the main ZARMAHÉ site, so its keys have their own prefix.
const K = {
  cart: "zarmahe_royal_cart",
  wishlist: "zarmahe_royal_wishlist",
  products: "zarmahe_royal_products_v1",
  categories: "zarmahe_royal_categories_v1",
  site: "zarmahe_royal_site_v1",
  orders: "zarmahe_royal_orders_v1",
  users: "zarmahe_royal_users_v1",
  session: "zarmahe_royal_session_v1",
  subscribers: "zarmahe_royal_subscribers_v1",
  admin: "zarmahe_royal_admin_v1",
  adminSession: "zarmahe_royal_admin_session_v1",
};

const loadSite = () => {
  const saved = readStore(K.site, {});
  return {
    ...DEFAULT_SITE,
    ...saved,
    announcement: { ...DEFAULT_SITE.announcement, ...(saved.announcement || {}) },
  };
};

const loadAdmin = () => ({ ...DEFAULT_ADMIN, ...readStore(K.admin, {}) });

export function ShopProvider({ children }) {
  const [cart, setCart] = usePersistent(K.cart, []);
  const [wishlist, setWishlist] = usePersistent(K.wishlist, []);
  const [products, setProducts] = usePersistent(K.products, PRODUCTS);
  const [categories, setCategories] = usePersistent(K.categories, CATEGORIES);
  const [site, setSite] = usePersistent(K.site, loadSite);
  const [orders, setOrders] = usePersistent(K.orders, []);
  const [users, setUsers] = usePersistent(K.users, []);
  const [sessionId, setSessionId] = usePersistent(K.session, null);
  const [subscribers, setSubscribers] = usePersistent(K.subscribers, []);
  const [adminCreds, setAdminCreds] = usePersistent(K.admin, loadAdmin);
  const [adminLoggedIn, setAdminLoggedIn] = usePersistent(K.adminSession, false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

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

  /* ---------------- Account ---------------- */
  const account = useMemo(() => users.find((u) => u.id === sessionId) || null, [users, sessionId]);

  /* ---------------- Cart ---------------- */
  const addToCart = useCallback(
    (id, size = "Default", qty = 1, openDrawer = true) => {
      const product = products.find((p) => p.id === id);
      if (!product) return;
      if (Number(product.stock) <= 0) {
        toast(`${product.name} is sold out`);
        return;
      }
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
    [products, setCart, toast]
  );

  const updateQty = useCallback(
    (id, size, qty) => {
      setCart((prev) =>
        qty <= 0
          ? prev.filter((i) => !(i.id === id && i.size === size))
          : prev.map((i) => (i.id === id && i.size === size ? { ...i, qty: Math.min(qty, 9) } : i))
      );
    },
    [setCart]
  );

  const removeItem = useCallback(
    (id, size) => {
      setCart((prev) => prev.filter((i) => !(i.id === id && i.size === size)));
    },
    [setCart]
  );

  const clearCart = useCallback(() => setCart([]), [setCart]);

  const toggleWishlist = useCallback(
    (id) => {
      const product = products.find((p) => p.id === id);
      setWishlist((prev) => {
        const has = prev.includes(id);
        toast(
          has
            ? `${product?.name || "Piece"} removed from wishlist`
            : `${product?.name || "Piece"} saved to wishlist`
        );
        return has ? prev.filter((w) => w !== id) : [...prev, id];
      });
    },
    [products, setWishlist, toast]
  );

  const items = useMemo(
    () =>
      cart
        .map((entry) => {
          const product = products.find((p) => p.id === entry.id);
          return product ? { ...entry, product, lineTotal: product.price * entry.qty } : null;
        })
        .filter(Boolean),
    [cart, products]
  );

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.lineTotal, 0), [items]);
  const count = useMemo(() => cart.reduce((sum, i) => sum + i.qty, 0), [cart]);

  /* ---------------- Orders ---------------- */
  const placeOrder = useCallback(
    (customer, promoCode = null) => {
      if (items.length === 0) return null;
      const code = promoCode ? String(promoCode).toUpperCase() : null;
      const promo = code ? site.promos.find((p) => p.code.toUpperCase() === code) : null;
      const discount = promo ? Math.round((subtotal * (Number(promo.percent) || 0)) / 100) : 0;
      const afterDiscount = subtotal - discount;
      const threshold = Number(site.freeShippingThreshold) || 0;
      const shipping = afterDiscount === 0 || afterDiscount >= threshold ? 0 : Number(site.shippingFee) || 0;
      const total = afterDiscount + shipping;

      const order = {
        number: "ZAR-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        date: new Date().toISOString(),
        status: "Pending",
        accountEmail: account ? account.email : null,
        customer: {
          name: customer.name.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
          address: customer.address.trim(),
          city: customer.city.trim(),
          pin: customer.pin.trim(),
        },
        items: items.map(({ product, size, qty, lineTotal }) => ({
          id: product.id,
          name: product.name,
          category: product.category,
          image: product.image,
          price: product.price,
          size,
          qty,
          lineTotal,
        })),
        subtotal,
        discount,
        promoCode: promo ? promo.code : null,
        shipping,
        total,
      };

      setOrders((prev) => [order, ...prev]);
      setProducts((prev) =>
        prev.map((p) => {
          const bought = order.items.filter((i) => i.id === p.id).reduce((sum, i) => sum + i.qty, 0);
          return bought ? { ...p, stock: Math.max(0, (Number(p.stock) || 0) - bought) } : p;
        })
      );
      setCart([]);
      return order;
    },
    [items, subtotal, site, account, setOrders, setProducts, setCart]
  );

  /* ---------------- Newsletter ---------------- */
  const subscribeNewsletter = useCallback(
    (email) => {
      const clean = email.trim().toLowerCase();
      setSubscribers((prev) =>
        prev.some((s) => s.email === clean) ? prev : [...prev, { email: clean, date: new Date().toISOString() }]
      );
    },
    [setSubscribers]
  );

  const removeSubscriber = useCallback(
    (email) => {
      setSubscribers((prev) => prev.filter((s) => s.email !== email));
    },
    [setSubscribers]
  );

  /* ---------------- Account actions ---------------- */
  const register = useCallback(
    ({ name, email, phone = "", password }) => {
      const clean = email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === clean)) {
        return { ok: false, error: "An account with this email already exists. Sign in instead." };
      }
      const user = {
        id: "USR-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        addresses: [],
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, user]);
      setSessionId(user.id);
      return { ok: true, user };
    },
    [users, setUsers, setSessionId]
  );

  const login = useCallback(
    ({ email, password }) => {
      const clean = email.trim().toLowerCase();
      const user = users.find((u) => u.email.toLowerCase() === clean);
      if (!user || user.password !== password) {
        return { ok: false, error: "Email or password is not correct. Create an account if you are new." };
      }
      setSessionId(user.id);
      return { ok: true, user };
    },
    [users, setSessionId]
  );

  const logout = useCallback(() => setSessionId(null), [setSessionId]);

  const updateProfile = useCallback(
    ({ name, email, phone }) => {
      if (!account) return { ok: false, error: "Sign in first." };
      const clean = email.trim().toLowerCase();
      if (users.some((u) => u.id !== account.id && u.email.toLowerCase() === clean)) {
        return { ok: false, error: "That email belongs to another account." };
      }
      const oldEmail = account.email.toLowerCase();
      const updated = { ...account, name: name.trim(), email: email.trim(), phone: (phone || "").trim() };
      setUsers((prev) => prev.map((u) => (u.id === account.id ? updated : u)));
      setOrders((prev) =>
        prev.map((o) =>
          o.accountEmail && o.accountEmail.toLowerCase() === oldEmail ? { ...o, accountEmail: updated.email } : o
        )
      );
      return { ok: true };
    },
    [account, users, setUsers, setOrders]
  );

  const changePassword = useCallback(
    (current, next) => {
      if (!account) return { ok: false, error: "Sign in first." };
      if (account.password !== current) return { ok: false, error: "Current password is not correct." };
      setUsers((prev) => prev.map((u) => (u.id === account.id ? { ...u, password: next } : u)));
      return { ok: true };
    },
    [account, setUsers]
  );

  const addAddress = useCallback(
    (address) => {
      if (!account) return;
      const id = "ADR-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== account.id) return u;
          const list = u.addresses || [];
          const isDefault = Boolean(address.isDefault) || list.length === 0;
          const cleared = list.map((a) => ({ ...a, isDefault: isDefault ? false : a.isDefault }));
          return { ...u, addresses: [...cleared, { ...address, id, isDefault }] };
        })
      );
      toast("Address saved");
    },
    [account, setUsers, toast]
  );

  const updateAddress = useCallback(
    (id, address) => {
      if (!account) return;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== account.id) return u;
          const isDefault = Boolean(address.isDefault);
          return {
            ...u,
            addresses: (u.addresses || []).map((a) =>
              a.id === id
                ? { ...a, ...address, id, isDefault }
                : { ...a, isDefault: isDefault ? false : a.isDefault }
            ),
          };
        })
      );
      toast("Address updated");
    },
    [account, setUsers, toast]
  );

  const removeAddress = useCallback(
    (id) => {
      if (!account) return;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== account.id) return u;
          const rest = (u.addresses || []).filter((a) => a.id !== id);
          if (rest.length && !rest.some((a) => a.isDefault)) rest[0] = { ...rest[0], isDefault: true };
          return { ...u, addresses: rest };
        })
      );
      toast("Address removed");
    },
    [account, setUsers, toast]
  );

  const setDefaultAddress = useCallback(
    (id) => {
      if (!account) return;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === account.id
            ? { ...u, addresses: (u.addresses || []).map((a) => ({ ...a, isDefault: a.id === id })) }
            : u
        )
      );
    },
    [account, setUsers]
  );

  /* ---------------- Admin actions ---------------- */
  const saveProduct = useCallback(
    (product) => {
      setProducts((prev) =>
        prev.some((p) => p.id === product.id)
          ? prev.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev]
      );
      toast(`${product.name} saved`);
    },
    [setProducts, toast]
  );

  const deleteProduct = useCallback(
    (id) => {
      const product = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((i) => i.id !== id));
      setWishlist((prev) => prev.filter((w) => w !== id));
      toast(`${product?.name || "Piece"} deleted`);
    },
    [products, setProducts, setCart, setWishlist, toast]
  );

  const saveCategory = useCallback(
    (category, originalName = null) => {
      setCategories((prev) =>
        originalName && prev.some((c) => c.name === originalName)
          ? prev.map((c) => (c.name === originalName ? category : c))
          : [...prev, category]
      );
      if (originalName && originalName !== category.name) {
        setProducts((list) => list.map((p) => (p.category === originalName ? { ...p, category: category.name } : p)));
      }
      toast(`${category.name} saved`);
    },
    [setCategories, setProducts, toast]
  );

  const deleteCategory = useCallback(
    (name) => {
      if (products.some((p) => p.category === name)) {
        toast(`Move or delete the ${name} pieces first`);
        return false;
      }
      setCategories((prev) => prev.filter((c) => c.name !== name));
      toast(`${name} deleted`);
      return true;
    },
    [products, setCategories, toast]
  );

  const updateSite = useCallback(
    (patch) => {
      setSite((prev) => ({ ...prev, ...patch }));
    },
    [setSite]
  );

  const updateOrderStatus = useCallback(
    (number, status) => {
      setOrders((prev) => prev.map((o) => (o.number === number ? { ...o, status } : o)));
    },
    [setOrders]
  );

  const deleteOrder = useCallback(
    (number) => {
      setOrders((prev) => prev.filter((o) => o.number !== number));
      toast("Order deleted");
    },
    [setOrders, toast]
  );

  const deleteUser = useCallback(
    (id) => {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      if (sessionId === id) setSessionId(null);
      toast("Customer removed");
    },
    [sessionId, setUsers, setSessionId, toast]
  );

  const adminLogin = useCallback(
    ({ email, password }) => {
      if (
        email.trim().toLowerCase() === adminCreds.email.toLowerCase() &&
        password === adminCreds.password
      ) {
        setAdminLoggedIn(true);
        return { ok: true };
      }
      return { ok: false, error: "Email or password is not correct." };
    },
    [adminCreds, setAdminLoggedIn]
  );

  const adminLogout = useCallback(() => setAdminLoggedIn(false), [setAdminLoggedIn]);

  const updateAdminProfile = useCallback(
    ({ name, email }) => {
      if (name.trim().length < 2) return { ok: false, error: "Enter an admin name." };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return { ok: false, error: "Enter a valid email." };
      setAdminCreds((c) => ({ ...c, name: name.trim(), email: email.trim() }));
      toast("Admin profile saved");
      return { ok: true };
    },
    [setAdminCreds, toast]
  );

  const changeAdminPassword = useCallback(
    (current, next) => {
      if (current !== adminCreds.password) return { ok: false, error: "Current password is not correct." };
      if (next.length < 6) return { ok: false, error: "New password must be at least 6 characters." };
      setAdminCreds((c) => ({ ...c, password: next }));
      toast("Admin password changed");
      return { ok: true };
    },
    [adminCreds, setAdminCreds, toast]
  );

  const resetAllData = useCallback(() => {
    setProducts(PRODUCTS);
    setCategories(CATEGORIES);
    setSite({ ...DEFAULT_SITE });
    setOrders([]);
    setUsers([]);
    setSessionId(null);
    setSubscribers([]);
    setAdminCreds({ ...DEFAULT_ADMIN });
    setCart([]);
    setWishlist([]);
    toast("All data reset to defaults");
  }, [setProducts, setCategories, setSite, setOrders, setUsers, setSessionId, setSubscribers, setAdminCreds, setCart, setWishlist, toast]);

  const value = {
    cart,
    items,
    count,
    subtotal,
    wishlist,
    addToCart,
    updateQty,
    removeItem,
    clearCart,
    toggleWishlist,
    drawerOpen,
    setDrawerOpen,
    toasts,
    toast,
    products,
    categories,
    site,
    orders,
    users,
    subscribers,
    account,
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    addAddress,
    updateAddress,
    removeAddress,
    setDefaultAddress,
    placeOrder,
    subscribeNewsletter,
    removeSubscriber,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    updateSite,
    updateOrderStatus,
    deleteOrder,
    deleteUser,
    adminCreds,
    adminLoggedIn,
    adminLogin,
    adminLogout,
    updateAdminProfile,
    changeAdminPassword,
    resetAllData,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
