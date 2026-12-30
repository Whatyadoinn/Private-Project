import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS, CATEGORIES } from "./data/products";
import { MARQUEE, PROMISES, TESTIMONIALS, VALUES } from "./data/content";
import { AUTH_ENABLED, authError, authBaseUrl, getSupabase } from "./supabase";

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

// Admin rights come from app_metadata, which only the Supabase dashboard or a
// server key can set. User metadata is editable by the user, so it is not used.
const isAdminAuthUser = (u) => Boolean(u?.app_metadata?.is_admin);

const mapAuthAccount = (u) => {
  if (!u) return null;
  const meta = u.user_metadata || {};
  const email = u.email || "";
  return {
    id: u.id,
    name: meta.name || meta.full_name || (email ? email.split("@")[0] : "") || u.phone || "Member",
    email,
    phone: meta.phone || u.phone || "",
    addresses: Array.isArray(meta.addresses) ? meta.addresses : [],
    createdAt: u.created_at || new Date().toISOString(),
  };
};

const K = {
  cart: "zarmahe_cart",
  wishlist: "zarmahe_wishlist",
  products: "zarmahe_products_v1",
  categories: "zarmahe_categories_v1",
  site: "zarmahe_site_v1",
  orders: "zarmahe_orders_v1",
  subscribers: "zarmahe_subscribers_v1",
};

const loadProducts = () => {
  const saved = readStore(K.products, null);
  if (!Array.isArray(saved)) return PRODUCTS;
  const ids = new Set(saved.map((p) => p.id));
  return [...saved, ...PRODUCTS.filter((p) => !ids.has(p.id))];
};

const loadCategories = () => {
  const saved = readStore(K.categories, null);
  if (!Array.isArray(saved)) return CATEGORIES;
  const names = new Set(saved.map((c) => c.name));
  return [...saved, ...CATEGORIES.filter((c) => !names.has(c.name))];
};

const loadSite = () => {
  const saved = readStore(K.site, {});
  return {
    ...DEFAULT_SITE,
    ...saved,
    announcement: { ...DEFAULT_SITE.announcement, ...(saved.announcement || {}) },
  };
};

export function ShopProvider({ children }) {
  const [cart, setCart] = usePersistent(K.cart, []);
  const [wishlist, setWishlist] = usePersistent(K.wishlist, []);
  const [products, setProducts] = usePersistent(K.products, loadProducts);
  const [categories, setCategories] = usePersistent(K.categories, loadCategories);
  const [site, setSite] = usePersistent(K.site, loadSite);
  const [orders, setOrders] = usePersistent(K.orders, []);
  const [subscribers, setSubscribers] = usePersistent(K.subscribers, []);
  const [authUser, setAuthUser] = useState(null);
  const [authReady, setAuthReady] = useState(!AUTH_ENABLED);
  const [recoveryMode, setRecoveryMode] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  // Keep the Supabase session in step with the page. It also finishes the
  // Google sign in and password reset links when the browser comes back.
  useEffect(() => {
    if (!AUTH_ENABLED) return undefined;
    let active = true;
    let sub;
    getSupabase().then((supabase) => {
      if (!active || !supabase) return;
      supabase.auth.getSession().then(({ data }) => {
        if (!active) return;
        setAuthUser(data.session?.user ?? null);
        setAuthReady(true);
      });
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        setAuthUser(session?.user ?? null);
        if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
      });
      sub = data.subscription;
    });
    return () => {
      active = false;
      if (sub) sub.unsubscribe();
    };
  }, []);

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
  const authAccount = useMemo(() => mapAuthAccount(authUser), [authUser]);
  const account = authAccount;
  const isAdmin = Boolean(authUser && isAdminAuthUser(authUser));
  const adminCreds = authAccount
    ? { name: authAccount.name, email: authAccount.email }
    : { name: "", email: "" };
  const adminLoggedIn = isAdmin;

  const saveAuthAddresses = useCallback(
    async (list) => {
      const supabase = await getSupabase();
      if (!supabase) return false;
      const { error } = await supabase.auth.updateUser({ data: { addresses: list } });
      if (error) toast(authError(error, "Could not save the address."));
      return !error;
    },
    [toast]
  );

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
  const register = useCallback(async ({ name, email, phone = "", password }) => {
    const supabase = await getSupabase();
    if (!supabase) return { ok: false, error: "Sign in is not set up yet." };
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim(), phone: phone.trim() }, emailRedirectTo: authBaseUrl() },
    });
    if (error) return { ok: false, error: authError(error) };
    if (!data.session) {
      return {
        ok: true,
        user: { name: name.trim() },
        message: "Check your email to confirm your account, then sign in.",
      };
    }
    return { ok: true, user: mapAuthAccount(data.user) };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const supabase = await getSupabase();
    if (!supabase) return { ok: false, error: "Sign in is not set up yet." };
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { ok: false, error: authError(error) };
    return { ok: true, user: mapAuthAccount(data.user) };
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const supabase = await getSupabase();
    if (!supabase) return { ok: false, error: "Google sign in is not set up on this site." };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: authBaseUrl() },
    });
    if (error) return { ok: false, error: authError(error) };
    return { ok: true };
  }, []);

  const resetPassword = useCallback(async (email) => {
    const supabase = await getSupabase();
    if (!supabase) return { ok: false, error: "Password reset is not set up on this site." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return { ok: false, error: "Enter your email address first." };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: authBaseUrl() });
    if (error) return { ok: false, error: authError(error) };
    return { ok: true };
  }, []);

  const completePasswordReset = useCallback(async (nextPassword) => {
    const supabase = await getSupabase();
    if (!supabase) return { ok: false, error: "Password reset is not set up on this site." };
    const { error } = await supabase.auth.updateUser({ password: nextPassword });
    if (error) return { ok: false, error: authError(error) };
    setRecoveryMode(false);
    return { ok: true };
  }, []);

  const cancelPasswordReset = useCallback(async () => {
    setRecoveryMode(false);
    const supabase = await getSupabase();
    if (supabase) await supabase.auth.signOut();
  }, []);

  const logout = useCallback(async () => {
    const supabase = await getSupabase();
    if (supabase) await supabase.auth.signOut();
  }, []);

  const updateProfile = useCallback(
    async ({ name, email, phone }) => {
      const supabase = await getSupabase();
      if (!supabase || !authAccount) return { ok: false, error: "Sign in first." };
      const patch = { data: { name: name.trim(), phone: (phone || "").trim() } };
      const emailChanged = email.trim().toLowerCase() !== (authAccount.email || "").toLowerCase();
      if (emailChanged) patch.email = email.trim();
      const { error } = await supabase.auth.updateUser(patch);
      if (error) return { ok: false, error: authError(error) };
      return { ok: true, message: emailChanged ? "Check your email to confirm the new address." : "" };
    },
    [authAccount]
  );

  const changePassword = useCallback(
    async (_current, next) => {
      const supabase = await getSupabase();
      if (!supabase || !authAccount) return { ok: false, error: "Sign in first." };
      const { error } = await supabase.auth.updateUser({ password: next });
      if (error) return { ok: false, error: authError(error) };
      return { ok: true };
    },
    [authAccount]
  );

  const addAddress = useCallback(
    async (address) => {
      if (!authAccount) return;
      const id = "ADR-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      const list = authAccount.addresses || [];
      const isDefault = Boolean(address.isDefault) || list.length === 0;
      const cleared = list.map((a) => ({ ...a, isDefault: isDefault ? false : a.isDefault }));
      if (await saveAuthAddresses([...cleared, { ...address, id, isDefault }])) toast("Address saved");
    },
    [authAccount, toast, saveAuthAddresses]
  );

  const updateAddress = useCallback(
    async (id, address) => {
      if (!authAccount) return;
      const isDefault = Boolean(address.isDefault);
      const next = (authAccount.addresses || []).map((a) =>
        a.id === id ? { ...a, ...address, id, isDefault } : { ...a, isDefault: isDefault ? false : a.isDefault }
      );
      if (await saveAuthAddresses(next)) toast("Address updated");
    },
    [authAccount, toast, saveAuthAddresses]
  );

  const removeAddress = useCallback(
    async (id) => {
      if (!authAccount) return;
      const rest = (authAccount.addresses || []).filter((a) => a.id !== id);
      if (rest.length && !rest.some((a) => a.isDefault)) rest[0] = { ...rest[0], isDefault: true };
      if (await saveAuthAddresses(rest)) toast("Address removed");
    },
    [authAccount, toast, saveAuthAddresses]
  );

  const setDefaultAddress = useCallback(
    async (id) => {
      if (!authAccount) return;
      const next = (authAccount.addresses || []).map((a) => ({ ...a, isDefault: a.id === id }));
      await saveAuthAddresses(next);
    },
    [authAccount, saveAuthAddresses]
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

  const adminLogin = useCallback(async ({ email, password }) => {
    const supabase = await getSupabase();
    if (!supabase) return { ok: false, error: "Admin sign in is not set up yet." };
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { ok: false, error: "Email or password is not correct." };
    if (!isAdminAuthUser(data.user)) {
      await supabase.auth.signOut();
      return { ok: false, error: "This account is not an admin." };
    }
    return { ok: true };
  }, []);

  const adminLogout = useCallback(async () => {
    const supabase = await getSupabase();
    if (supabase) await supabase.auth.signOut();
  }, []);

  const updateAdminProfile = useCallback(
    async ({ name, email }) => {
      const supabase = await getSupabase();
      if (!supabase || !authAccount) return { ok: false, error: "Sign in first." };
      if (name.trim().length < 2) return { ok: false, error: "Enter an admin name." };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return { ok: false, error: "Enter a valid email." };
      const patch = { data: { name: name.trim() } };
      const emailChanged = email.trim().toLowerCase() !== (authAccount.email || "").toLowerCase();
      if (emailChanged) patch.email = email.trim();
      const { error } = await supabase.auth.updateUser(patch);
      if (error) return { ok: false, error: authError(error) };
      toast(emailChanged ? "Admin profile saved. Check your email to confirm the new address." : "Admin profile saved");
      return { ok: true };
    },
    [authAccount, toast]
  );

  const changeAdminPassword = useCallback(
    async (_current, next) => {
      if (next.length < 6) return { ok: false, error: "New password must be at least 6 characters." };
      const supabase = await getSupabase();
      if (!supabase || !authAccount) return { ok: false, error: "Sign in first." };
      const { error } = await supabase.auth.updateUser({ password: next });
      if (error) return { ok: false, error: authError(error) };
      toast("Admin password changed");
      return { ok: true };
    },
    [authAccount, toast]
  );

  const resetAllData = useCallback(() => {
    setProducts(PRODUCTS);
    setCategories(CATEGORIES);
    setSite({ ...DEFAULT_SITE });
    setOrders([]);
    setSubscribers([]);
    setCart([]);
    setWishlist([]);
    toast("Shop data reset to defaults");
  }, [setProducts, setCategories, setSite, setOrders, setSubscribers, setCart, setWishlist, toast]);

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
    subscribers,
    account,
    authEnabled: AUTH_ENABLED,
    authReady,
    isAdmin,
    register,
    login,
    loginWithGoogle,
    resetPassword,
    recoveryMode,
    completePasswordReset,
    cancelPasswordReset,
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
