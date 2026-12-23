import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ORDER_STATUSES, DEFAULT_ADMIN, useShop } from "../store";
import { formatINR } from "../data/products";
import { Check, Lock, LogOut, Plus, Search, Trash } from "../components/icons";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "piece";

const splitList = (text) =>
  String(text || "")
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "products", label: "Products" },
  { id: "collections", label: "Collections" },
  { id: "content", label: "Site Content" },
  { id: "orders", label: "Orders" },
  { id: "customers", label: "Customers" },
  { id: "promos", label: "Promos & Shipping" },
  { id: "settings", label: "Settings" },
];

const PROMISE_ICONS = [
  { id: "truck", label: "Truck" },
  { id: "shield", label: "Shield" },
  { id: "gem", label: "Gem" },
  { id: "sparkle", label: "Sparkle" },
];

/* ================= ENTRY ================= */
export default function Admin() {
  const { adminLoggedIn } = useShop();
  return adminLoggedIn ? <AdminPanel /> : <AdminLogin />;
}

function AdminLogin() {
  const { adminLogin, adminCreds } = useShop();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const isDefault = adminCreds.email === DEFAULT_ADMIN.email && adminCreds.password === DEFAULT_ADMIN.password;

  const submit = (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("Enter your email and password.");
      return;
    }
    const res = adminLogin(form);
    if (!res.ok) setError(res.error);
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div className="crumb">
            <Link to="/">Home</Link>
            <i>✦</i>
            <span>Admin</span>
          </div>
          <h1>
            Maison <em>admin</em>
          </h1>
          <p>Sign in to manage products, site content, orders and more.</p>
          <div className="rule" />
        </div>

        <div className="admin-login-card">
          <div className="auth-badge">
            <Lock />
          </div>
          <h2 className="auth-title">Admin Login</h2>
          <form className="form-stack" onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="adm-email">Email</label>
              <input
                id="adm-email"
                type="email"
                autoComplete="username"
                value={form.email}
                onChange={(e) => {
                  setForm((f) => ({ ...f, email: e.target.value }));
                  setError("");
                }}
              />
            </div>
            <div className="field">
              <label htmlFor="adm-pass">Password</label>
              <input
                id="adm-pass"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => {
                  setForm((f) => ({ ...f, password: e.target.value }));
                  setError("");
                }}
              />
            </div>
            {error && <p className="field-error">{error}</p>}
            <button type="submit" className="btn btn-gold btn-block" style={{ marginTop: 6 }}>
              Sign In
            </button>
          </form>
          {isDefault && (
            <p className="note-box" style={{ marginTop: 20 }}>
              Demo login: <b>{DEFAULT_ADMIN.email}</b> / <b>{DEFAULT_ADMIN.password}</b>. You can change it in Settings after you sign in.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminPanel() {
  const { adminLogout, adminCreds, toast } = useShop();
  const [tab, setTab] = useState("overview");

  return (
    <div className="page">
      <div className="container">
        <div className="admin-top">
          <div>
            <div className="crumb" style={{ justifyContent: "flex-start" }}>
              <Link to="/">Home</Link>
              <i>✦</i>
              <span>Admin</span>
            </div>
            <h1 className="admin-title">
              Admin <em>Panel</em>
            </h1>
            <p className="admin-sub">
              Signed in as {adminCreds.name} · {adminCreds.email}. Changes save in this browser at once.
            </p>
          </div>
          <div className="admin-actions">
            <Link to="/" className="btn btn-outline btn-sm">
              View Store
            </Link>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => {
                adminLogout();
                toast("Signed out of admin");
              }}
            >
              <LogOut style={{ width: 14, height: 14 }} /> Log Out
            </button>
          </div>
        </div>

        <div className="admin-layout">
          <nav className="admin-nav" aria-label="Admin sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={tab === t.id ? "active" : ""}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="admin-main">
            {tab === "overview" && <Overview onTab={setTab} />}
            {tab === "products" && <ProductsAdmin />}
            {tab === "collections" && <CollectionsAdmin />}
            {tab === "content" && <ContentAdmin />}
            {tab === "orders" && <OrdersAdmin />}
            {tab === "customers" && <CustomersAdmin />}
            {tab === "promos" && <PromosAdmin />}
            {tab === "settings" && <SettingsAdmin />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= SHARED FIELDS ================= */
function TextField({ id, label, value, onChange, error, type = "text", placeholder, hint, full = false }) {
  return (
    <div className={`field ${full ? "full" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={error ? "invalid" : ""}
      />
      {hint && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

function AreaField({ id, label, value, onChange, rows = 3, hint, full = true }) {
  return (
    <div className={`field ${full ? "full" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}

/* ================= OVERVIEW ================= */
function Overview({ onTab }) {
  const { products, categories, orders, users, subscribers } = useShop();
  const revenue = orders.filter((o) => o.status !== "Cancelled").reduce((sum, o) => sum + o.total, 0);
  const low = products.filter((p) => Number(p.stock) <= 5);
  const recent = orders.slice(0, 5);

  return (
    <>
      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <strong>{products.length}</strong>
          <span>Products</span>
        </div>
        <div className="stat-card">
          <strong>{categories.length}</strong>
          <span>Collections</span>
        </div>
        <div className="stat-card">
          <strong>{orders.length}</strong>
          <span>Orders</span>
        </div>
        <div className="stat-card">
          <strong>{formatINR(revenue)}</strong>
          <span>Order value</span>
        </div>
        <div className="stat-card">
          <strong>{users.length}</strong>
          <span>Customers</span>
        </div>
        <div className="stat-card">
          <strong>{subscribers.length}</strong>
          <span>Subscribers</span>
        </div>
      </div>

      <section className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-title-row">
          <div>
            <h2>Recent orders</h2>
            <p className="panel-sub">The last five orders placed in this store.</p>
          </div>
          <button type="button" className="mini-btn" onClick={() => onTab("orders")}>
            View all
          </button>
        </div>
        {recent.length === 0 ? (
          <div className="note-box">No orders yet. Place an order from the store to see it here.</div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Pieces</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.number}>
                    <td>
                      <b>{o.number}</b>
                      <div className="order-date">{formatDate(o.date)}</div>
                    </td>
                    <td>
                      {o.customer.name}
                      <div className="order-date">{o.customer.email}</div>
                    </td>
                    <td>{o.items.reduce((sum, i) => sum + i.qty, 0)}</td>
                    <td>{formatINR(o.total)}</td>
                    <td>
                      <span className={`pill ${o.status.toLowerCase()}`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-title-row">
          <div>
            <h2>Low stock</h2>
            <p className="panel-sub">Pieces with 5 or fewer in stock.</p>
          </div>
          <button type="button" className="mini-btn" onClick={() => onTab("products")}>
            Edit products
          </button>
        </div>
        {low.length === 0 ? (
          <div className="note-box">Every piece has healthy stock.</div>
        ) : (
          <div className="low-stock-list">
            {low.map((p) => (
              <div className="low-stock-row" key={p.id}>
                <img className="thumb" src={p.image} alt="" />
                <div>
                  <b>{p.name}</b>
                  <small>{p.category}</small>
                </div>
                <span className={`pill ${Number(p.stock) <= 0 ? "cancelled" : "pending"}`}>
                  {Number(p.stock) <= 0 ? "Sold out" : `${p.stock} left`}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

/* ================= PRODUCTS ================= */
const EMPTY_DRAFT = {
  id: "",
  name: "",
  category: "",
  price: "",
  compareAt: "",
  stock: "10",
  badge: "",
  rating: "4.8",
  reviews: "0",
  bestseller: false,
  isNew: false,
  readyToShip: false,
  image: "",
  more: "",
  note: "",
  description: "",
  specs: "",
  sizes: "",
  sizeLabel: "",
  sizeUnit: "",
  sizeHelp: "",
  material: "",
  care: "",
};

const toDraft = (p) => ({
  id: p.id,
  name: p.name || "",
  category: p.category || "",
  price: String(p.price ?? ""),
  compareAt: p.compareAt != null ? String(p.compareAt) : "",
  stock: String(p.stock ?? 0),
  badge: p.badge || "",
  rating: String(p.rating ?? 4.8),
  reviews: String(p.reviews ?? 0),
  bestseller: Boolean(p.bestseller),
  isNew: Boolean(p.isNew),
  readyToShip: Boolean(p.readyToShip),
  image: p.image || "",
  more: (p.more || []).join("\n"),
  note: p.note || "",
  description: p.description || "",
  specs: (p.specs || []).join(", "),
  sizes: (p.sizes || []).join(", "),
  sizeLabel: p.sizeLabel || "",
  sizeUnit: p.sizeUnit || "",
  sizeHelp: p.sizeHelp || "",
  material: p.material || "",
  care: p.care || "",
});

function ProductsAdmin() {
  const { products, categories, saveProduct, deleteProduct } = useShop();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [draft, setDraft] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  const list = useMemo(
    () =>
      products.filter(
        (p) =>
          (cat === "All" || p.category === cat) &&
          [p.name, p.category, p.id].join(" ").toLowerCase().includes(query.trim().toLowerCase())
      ),
    [products, cat, query]
  );

  const startNew = () => {
    setErrors({});
    setDeleteId(null);
    setDraft({ ...EMPTY_DRAFT, category: categories[0]?.name || "Rings" });
  };
  const startEdit = (p) => {
    setErrors({});
    setDeleteId(null);
    setDraft(toDraft(p));
  };
  const setField = (key, value) => setDraft((d) => ({ ...d, [key]: value }));

  const save = (e) => {
    e.preventDefault();
    const errs = {};
    if (draft.name.trim().length < 2) errs.name = "Enter a product name";
    if (!(Number(draft.price) > 0)) errs.price = "Enter a price above 0";
    if (!categories.some((c) => c.name === draft.category)) errs.category = "Choose a collection";
    if (!draft.image.trim()) errs.image = "Add an image path or link";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    let id = draft.id;
    if (!id) {
      const base = slugify(draft.name);
      id = base;
      let n = 2;
      while (products.some((p) => p.id === id)) id = `${base}-${n++}`;
    }
    const more = splitList(draft.more);
    const sizes = splitList(draft.sizes);
    const compareAt = Math.round(Number(draft.compareAt));
    const product = {
      id,
      name: draft.name.trim(),
      category: draft.category,
      price: Math.max(0, Math.round(Number(draft.price) || 0)),
      image: draft.image.trim(),
      rating: Math.min(5, Math.max(0, Number(draft.rating) || 0)),
      reviews: Math.max(0, Math.round(Number(draft.reviews) || 0)),
      note: draft.note.trim(),
      description: draft.description.trim(),
      specs: splitList(draft.specs),
      sizes: sizes.length ? sizes : null,
      sizeLabel: draft.sizeLabel.trim() || "Size",
      sizeUnit: draft.sizeUnit.trim(),
      sizeHelp: draft.sizeHelp.trim(),
      stock: Math.max(0, Math.round(Number(draft.stock) || 0)),
      bestseller: Boolean(draft.bestseller),
      isNew: Boolean(draft.isNew),
      readyToShip: Boolean(draft.readyToShip),
      material: draft.material.trim(),
      care: draft.care.trim(),
    };
    if (compareAt > 0) product.compareAt = compareAt;
    if (draft.badge.trim()) product.badge = draft.badge.trim();
    if (more.length) product.more = more;

    saveProduct(product);
    setDraft(null);
  };

  return (
    <>
      {draft && (
        <form className="editor-card" onSubmit={save} noValidate>
          <h3>{draft.id ? "Edit piece" : "Add a new piece"}</h3>
          <div className="editor-grid">
            <TextField id="ed-name" label="Name" value={draft.name} onChange={(v) => setField("name", v)} error={errors.name} />
            <div className="field">
              <label htmlFor="ed-cat">Collection</label>
              <select id="ed-cat" value={draft.category} onChange={(e) => setField("category", e.target.value)}>
                {categories.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.category && <span className="field-error">{errors.category}</span>}
            </div>
            <TextField id="ed-price" label="Price (₹)" type="number" value={draft.price} onChange={(v) => setField("price", v)} error={errors.price} />
            <TextField id="ed-compare" label="Compare-at price (₹, optional)" type="number" value={draft.compareAt} onChange={(v) => setField("compareAt", v)} hint="Leave blank to hide the old price." />
            <TextField id="ed-stock" label="Stock" type="number" value={draft.stock} onChange={(v) => setField("stock", v)} />
            <TextField id="ed-badge" label="Badge" value={draft.badge} onChange={(v) => setField("badge", v)} placeholder="Bestseller, New…" />
            <TextField id="ed-rating" label="Rating (0–5)" type="number" value={draft.rating} onChange={(v) => setField("rating", v)} />
            <TextField id="ed-reviews" label="Review count" type="number" value={draft.reviews} onChange={(v) => setField("reviews", v)} />
            <div className="field full">
              <div className="check-row">
                <label className="check-field">
                  <input type="checkbox" checked={draft.bestseller} onChange={(e) => setField("bestseller", e.target.checked)} /> Bestseller
                </label>
                <label className="check-field">
                  <input type="checkbox" checked={draft.isNew} onChange={(e) => setField("isNew", e.target.checked)} /> Mark as new
                </label>
                <label className="check-field">
                  <input type="checkbox" checked={draft.readyToShip} onChange={(e) => setField("readyToShip", e.target.checked)} /> Ready to ship
                </label>
              </div>
            </div>
            <TextField id="ed-image" label="Main image" value={draft.image} onChange={(v) => setField("image", v)} error={errors.image} hint="A path like images/necklace-choker-kundan.jpg or a full https:// link." full />
            {draft.image.trim() && <img className="input-preview" src={draft.image.trim()} alt="" />}
            <AreaField id="ed-more" label="More images (one per line)" rows={2} value={draft.more} onChange={(v) => setField("more", v)} />
            <TextField id="ed-note" label="Short note" value={draft.note} onChange={(v) => setField("note", v)} hint="One line shown on cards." full />
            <AreaField id="ed-desc" label="Description" rows={3} value={draft.description} onChange={(v) => setField("description", v)} />
            <TextField id="ed-specs" label="Specs" value={draft.specs} onChange={(v) => setField("specs", v)} hint="Separate with commas. Example: 18k Gold, 0.75 ct Diamond" full />
            <TextField id="ed-sizes" label="Sizes" value={draft.sizes} onChange={(v) => setField("sizes", v)} hint="Separate with commas. Leave blank for no size choice." full />
            <TextField id="ed-sizelabel" label="Size label" value={draft.sizeLabel} onChange={(v) => setField("sizeLabel", v)} placeholder="Ring size" />
            <TextField id="ed-sizeunit" label="Size unit" value={draft.sizeUnit} onChange={(v) => setField("sizeUnit", v)} placeholder="IN" />
            <AreaField id="ed-sizehelp" label="Size help" rows={2} value={draft.sizeHelp} onChange={(v) => setField("sizeHelp", v)} />
            <TextField id="ed-material" label="Material" value={draft.material} onChange={(v) => setField("material", v)} full />
            <AreaField id="ed-care" label="Care" rows={2} value={draft.care} onChange={(v) => setField("care", v)} />
          </div>
          <div className="editor-foot">
            <button type="submit" className="btn btn-gold btn-sm">
              Save Piece
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setDraft(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <section className="panel">
        <div className="panel-title-row">
          <div>
            <h2>Products</h2>
            <p className="panel-sub">Add, edit or remove pieces. Changes show in the store at once.</p>
          </div>
          {!draft && (
            <button type="button" className="btn btn-gold btn-sm" onClick={startNew}>
              <Plus style={{ width: 14, height: 14 }} /> Add Product
            </button>
          )}
        </div>

        <div className="admin-toolbar">
          <div className="search-box">
            <Search />
            <input
              type="text"
              placeholder="Search products…"
              aria-label="Search products"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="select" aria-label="Filter by collection" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="All">All collections</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Piece</th>
                <th>Collection</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Flags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => {
                const stock = Number(p.stock) || 0;
                const flags = [
                  p.bestseller ? "Bestseller" : "",
                  p.isNew ? "New" : "",
                  p.readyToShip ? "Ready to ship" : "",
                  p.badge || "",
                ].filter((v, i, a) => v && a.indexOf(v) === i);
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="cell-product">
                        <img className="thumb" src={p.image} alt="" />
                        <div>
                          <b>{p.name}</b>
                          <small>{p.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>
                      {formatINR(p.price)}
                      {p.compareAt ? <div className="order-date">was {formatINR(p.compareAt)}</div> : null}
                    </td>
                    <td>
                      {stock <= 0 ? (
                        <span className="pill cancelled">Sold out</span>
                      ) : stock <= 5 ? (
                        <span className="pill pending">{stock} left</span>
                      ) : (
                        stock
                      )}
                    </td>
                    <td>{flags.length ? flags.join(", ") : "—"}</td>
                    <td>
                      <div className="admin-actions">
                        <button type="button" className="mini-btn" onClick={() => startEdit(p)}>
                          Edit
                        </button>
                        {deleteId === p.id ? (
                          <button
                            type="button"
                            className="mini-btn danger"
                            onClick={() => {
                              deleteProduct(p.id);
                              setDeleteId(null);
                            }}
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button type="button" className="mini-btn danger" onClick={() => setDeleteId(p.id)}>
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="empty" style={{ padding: "30px 10px" }}>
                      <h3>No products found</h3>
                      <p>Try a different search, or add a new piece.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/* ================= COLLECTIONS ================= */
function CollectionsAdmin() {
  const { categories, products, saveCategory, deleteCategory, toast } = useShop();
  const [edits, setEdits] = useState({});
  const [newCat, setNewCat] = useState({ name: "", tagline: "", image: "" });
  const [deleteName, setDeleteName] = useState(null);

  const draftFor = (c) => edits[c.name] || { name: c.name, tagline: c.tagline || "", image: c.image || "" };
  const update = (c, key, value) => setEdits((prev) => ({ ...prev, [c.name]: { ...draftFor(c), [key]: value } }));

  const save = (c) => {
    const d = draftFor(c);
    const name = d.name.trim();
    if (!name) return toast("Enter a collection name");
    if (categories.some((x) => x.name !== c.name && x.name.toLowerCase() === name.toLowerCase())) {
      return toast("That collection name already exists");
    }
    if (!d.image.trim()) return toast("Add a collection image");
    saveCategory({ name, tagline: d.tagline.trim(), image: d.image.trim() }, c.name);
    setEdits((prev) => {
      const next = { ...prev };
      delete next[c.name];
      return next;
    });
    return undefined;
  };

  const add = (e) => {
    e.preventDefault();
    const name = newCat.name.trim();
    if (!name) return toast("Enter a collection name");
    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      return toast("That collection name already exists");
    }
    if (!newCat.image.trim()) return toast("Add a collection image");
    saveCategory({
      name,
      tagline: newCat.tagline.trim() || "A new collection",
      image: newCat.image.trim(),
    });
    setNewCat({ name: "", tagline: "", image: "" });
    return undefined;
  };

  return (
    <>
      <section className="panel" style={{ marginBottom: 24 }}>
        <h2>Collections</h2>
        <p className="panel-sub">
          Edit the name, tagline and image of each collection. Renaming a collection also moves its pieces.
        </p>

        {categories.map((c) => {
          const d = draftFor(c);
          const count = products.filter((p) => p.category === c.name).length;
          return (
            <div className="editor-row" key={c.name}>
              <div className="row-head">
                <span>{c.name}</span>
                <span className="order-date">{count} {count === 1 ? "piece" : "pieces"}</span>
              </div>
              <div className="editor-grid">
                <TextField id={`col-name-${c.name}`} label="Name" value={d.name} onChange={(v) => update(c, "name", v)} />
                <TextField id={`col-tag-${c.name}`} label="Tagline" value={d.tagline} onChange={(v) => update(c, "tagline", v)} />
                <TextField id={`col-img-${c.name}`} label="Image" value={d.image} onChange={(v) => update(c, "image", v)} full />
                {d.image.trim() && <img className="input-preview" src={d.image.trim()} alt="" />}
              </div>
              <div className="admin-actions" style={{ marginTop: 14 }}>
                <button type="button" className="mini-btn" onClick={() => save(c)}>
                  Save Collection
                </button>
                {deleteName === c.name ? (
                  <button
                    type="button"
                    className="mini-btn danger"
                    onClick={() => {
                      deleteCategory(c.name);
                      setDeleteName(null);
                    }}
                  >
                    Confirm Delete
                  </button>
                ) : (
                  <button type="button" className="mini-btn danger" onClick={() => setDeleteName(c.name)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section className="panel">
        <h2>Add a collection</h2>
        <p className="panel-sub">New collections appear in the menu, filters and home page.</p>
        <form className="editor-grid" onSubmit={add} noValidate>
          <TextField id="newcol-name" label="Name" value={newCat.name} onChange={(v) => setNewCat((c) => ({ ...c, name: v }))} />
          <TextField id="newcol-tag" label="Tagline" value={newCat.tagline} onChange={(v) => setNewCat((c) => ({ ...c, tagline: v }))} />
          <TextField id="newcol-img" label="Image" value={newCat.image} onChange={(v) => setNewCat((c) => ({ ...c, image: v }))} hint="A path like images/rings-box.jpg or a full https:// link." full />
          {newCat.image.trim() && <img className="input-preview" src={newCat.image.trim()} alt="" />}
          <div className="editor-foot full">
            <button type="submit" className="btn btn-gold btn-sm">
              <Plus style={{ width: 14, height: 14 }} /> Add Collection
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

/* ================= SITE CONTENT ================= */
function ContentAdmin() {
  const { site, updateSite } = useShop();
  const [newMarquee, setNewMarquee] = useState("");

  const setAnnounce = (key, value) => updateSite({ announcement: { ...site.announcement, [key]: value } });
  const setList = (key, list) => updateSite({ [key]: list });
  const updateItem = (key, i, patch) =>
    setList(
      key,
      site[key].map((item, idx) => (idx === i ? { ...item, ...patch } : item))
    );
  const removeItem = (key, i) => setList(key, site[key].filter((_, idx) => idx !== i));

  return (
    <section className="panel">
      <h2>Site content</h2>
      <p className="panel-sub">Change the words on the storefront. Every edit is saved at once.</p>

      <div className="content-group">
        <h3>Announcement bar</h3>
        <div className="editor-grid">
          <TextField id="an-line" label="Main line" value={site.announcement.line} onChange={(v) => setAnnounce("line", v)} />
          <TextField id="an-right" label="Second line" value={site.announcement.right} onChange={(v) => setAnnounce("right", v)} />
          <TextField id="an-code" label="Promo code shown (optional)" value={site.announcement.code} onChange={(v) => setAnnounce("code", v)} />
          <TextField id="an-note" label="Note after code" value={site.announcement.note} onChange={(v) => setAnnounce("note", v)} />
        </div>
      </div>

      <div className="content-group">
        <h3>Marquee strip</h3>
        {site.marquee.map((text, i) => (
          <div className="inline-row" key={i}>
            <input
              className="line-input"
              type="text"
              aria-label={`Marquee item ${i + 1}`}
              value={text}
              onChange={(e) =>
                setList(
                  "marquee",
                  site.marquee.map((m, idx) => (idx === i ? e.target.value : m))
                )
              }
            />
            <button type="button" className="mini-btn danger" onClick={() => removeItem("marquee", i)}>
              Remove
            </button>
          </div>
        ))}
        <div className="inline-row">
          <input
            className="line-input"
            type="text"
            placeholder="Add a new marquee line"
            value={newMarquee}
            onChange={(e) => setNewMarquee(e.target.value)}
          />
          <button
            type="button"
            className="mini-btn"
            onClick={() => {
              const text = newMarquee.trim();
              if (!text) return;
              setList("marquee", [...site.marquee, text]);
              setNewMarquee("");
            }}
          >
            <Plus style={{ width: 12, height: 12 }} /> Add
          </button>
        </div>
      </div>

      <div className="content-group">
        <h3>Promise cards</h3>
        {site.promises.map((pr, i) => (
          <div className="editor-row" key={i}>
            <div className="row-head">
              <span>Promise {i + 1}</span>
              <button type="button" className="mini-btn danger" onClick={() => removeItem("promises", i)}>
                Remove
              </button>
            </div>
            <div className="editor-grid">
              <div className="field">
                <label htmlFor={`pr-icon-${i}`}>Icon</label>
                <select id={`pr-icon-${i}`} value={pr.icon} onChange={(e) => updateItem("promises", i, { icon: e.target.value })}>
                  {PROMISE_ICONS.map((ic) => (
                    <option key={ic.id} value={ic.id}>
                      {ic.label}
                    </option>
                  ))}
                </select>
              </div>
              <TextField id={`pr-title-${i}`} label="Title" value={pr.title} onChange={(v) => updateItem("promises", i, { title: v })} />
              <AreaField id={`pr-text-${i}`} label="Text" rows={2} value={pr.text} onChange={(v) => updateItem("promises", i, { text: v })} />
            </div>
          </div>
        ))}
        <button
          type="button"
          className="mini-btn"
          onClick={() =>
            setList("promises", [...site.promises, { icon: "sparkle", title: "New promise", text: "Describe this promise." }])
          }
        >
          <Plus style={{ width: 12, height: 12 }} /> Add Promise
        </button>
      </div>

      <div className="content-group">
        <h3>Testimonials</h3>
        {site.testimonials.map((t, i) => (
          <div className="editor-row" key={i}>
            <div className="row-head">
              <span>Review {i + 1}</span>
              <button type="button" className="mini-btn danger" onClick={() => removeItem("testimonials", i)}>
                Remove
              </button>
            </div>
            <div className="editor-grid">
              <AreaField id={`te-quote-${i}`} label="Quote" rows={3} value={t.quote} onChange={(v) => updateItem("testimonials", i, { quote: v })} />
              <TextField id={`te-name-${i}`} label="Name" value={t.name} onChange={(v) => updateItem("testimonials", i, { name: v })} />
              <TextField id={`te-role-${i}`} label="City & piece" value={t.role} onChange={(v) => updateItem("testimonials", i, { role: v })} />
            </div>
          </div>
        ))}
        <button
          type="button"
          className="mini-btn"
          onClick={() =>
            setList("testimonials", [...site.testimonials, { quote: "A lovely experience.", name: "New customer", role: "City · Piece" }])
          }
        >
          <Plus style={{ width: 12, height: 12 }} /> Add Testimonial
        </button>
      </div>

      <div className="content-group" style={{ marginBottom: 0 }}>
        <h3>Values (About page)</h3>
        {site.values.map((v, i) => (
          <div className="editor-row" key={i}>
            <div className="row-head">
              <span>Value {i + 1}</span>
              <button type="button" className="mini-btn danger" onClick={() => removeItem("values", i)}>
                Remove
              </button>
            </div>
            <div className="editor-grid">
              <TextField id={`va-num-${i}`} label="Number" value={v.number} onChange={(val) => updateItem("values", i, { number: val })} />
              <TextField id={`va-title-${i}`} label="Title" value={v.title} onChange={(val) => updateItem("values", i, { title: val })} />
              <AreaField id={`va-text-${i}`} label="Text" rows={2} value={v.text} onChange={(val) => updateItem("values", i, { text: val })} />
            </div>
          </div>
        ))}
        <button
          type="button"
          className="mini-btn"
          onClick={() => setList("values", [...site.values, { number: "IV", title: "New value", text: "Describe this value." }])}
        >
          <Plus style={{ width: 12, height: 12 }} /> Add Value
        </button>
      </div>
    </section>
  );
}

/* ================= ORDERS ================= */
function OrdersAdmin() {
  const { orders, updateOrderStatus, deleteOrder } = useShop();
  const [deleteNum, setDeleteNum] = useState(null);

  return (
    <section className="panel">
      <div className="panel-title-row">
        <div>
          <h2>Orders</h2>
          <p className="panel-sub">Orders placed in this store. Change the status as they move.</p>
        </div>
        <span className="pill">{orders.length} total</span>
      </div>

      {orders.length === 0 ? (
        <div className="note-box">No orders yet. Place an order from the store to see it here.</div>
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.number}>
                  <td>
                    <b>{o.number}</b>
                    <div className="order-date">{formatDate(o.date)}</div>
                  </td>
                  <td>
                    {o.customer.name}
                    <div className="order-date">{o.customer.email}</div>
                    <div className="order-date">{o.customer.phone}</div>
                    <div className="order-date">
                      {o.customer.address}, {o.customer.city} — {o.customer.pin}
                    </div>
                  </td>
                  <td>
                    {o.items.map((it) => (
                      <div key={`${it.id}-${it.size}`} className="order-date" style={{ color: "var(--champagne)" }}>
                        {it.name} × {it.qty}
                        {it.size !== "Default" ? ` (${it.size})` : ""}
                      </div>
                    ))}
                    {o.promoCode && <div className="order-date">Code {o.promoCode}</div>}
                  </td>
                  <td>{formatINR(o.total)}</td>
                  <td>
                    <select
                      className="select status-select"
                      aria-label={`Status for ${o.number}`}
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o.number, e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    {deleteNum === o.number ? (
                      <button
                        type="button"
                        className="mini-btn danger"
                        onClick={() => {
                          deleteOrder(o.number);
                          setDeleteNum(null);
                        }}
                      >
                        Confirm Delete
                      </button>
                    ) : (
                      <button type="button" className="mini-btn danger" onClick={() => setDeleteNum(o.number)}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ================= CUSTOMERS ================= */
function CustomersAdmin() {
  const { users, orders, subscribers, deleteUser, removeSubscriber } = useShop();
  const [delId, setDelId] = useState(null);

  return (
    <>
      <section className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-title-row">
          <div>
            <h2>Customers</h2>
            <p className="panel-sub">Accounts created on this store.</p>
          </div>
          <span className="pill">{users.length} total</span>
        </div>

        {users.length === 0 ? (
          <div className="note-box">No customer accounts yet. Create one from the Account page.</div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th>Orders</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const count = orders.filter(
                    (o) => o.accountEmail && o.accountEmail.toLowerCase() === u.email.toLowerCase()
                  ).length;
                  return (
                    <tr key={u.id}>
                      <td>
                        <b>{u.name}</b>
                        <div className="order-date">{u.id}</div>
                      </td>
                      <td>{u.email}</td>
                      <td>{u.phone || "—"}</td>
                      <td>{formatDate(u.createdAt)}</td>
                      <td>{count}</td>
                      <td>
                        {delId === u.id ? (
                          <button
                            type="button"
                            className="mini-btn danger"
                            onClick={() => {
                              deleteUser(u.id);
                              setDelId(null);
                            }}
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button type="button" className="mini-btn danger" onClick={() => setDelId(u.id)}>
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-title-row">
          <div>
            <h2>Newsletter subscribers</h2>
            <p className="panel-sub">Emails from the Inner Circle sign-up form.</p>
          </div>
          <span className="pill">{subscribers.length} total</span>
        </div>
        {subscribers.length === 0 ? (
          <div className="note-box">No subscribers yet.</div>
        ) : (
          <div className="subscriber-list">
            {subscribers.map((s) => (
              <div className="subscriber-row" key={s.email}>
                <span>{s.email}</span>
                <small>{formatDate(s.date)}</small>
                <button type="button" className="mini-btn danger" onClick={() => removeSubscriber(s.email)}>
                  <Trash style={{ width: 12, height: 12 }} /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

/* ================= PROMOS & SHIPPING ================= */
function PromosAdmin() {
  const { site, updateSite, toast } = useShop();
  const [newPromo, setNewPromo] = useState({ code: "", percent: "10" });

  const setPromo = (i, patch) =>
    updateSite({ promos: site.promos.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) });
  const removePromo = (i) => updateSite({ promos: site.promos.filter((_, idx) => idx !== i) });

  const addPromo = (e) => {
    e.preventDefault();
    const code = newPromo.code.trim().toUpperCase();
    const percent = Number(newPromo.percent);
    if (!/^[A-Z0-9]{3,20}$/.test(code)) return toast("Use 3–20 letters or numbers for the code");
    if (site.promos.some((p) => p.code.toUpperCase() === code)) return toast("That code already exists");
    if (!(percent > 0 && percent <= 90)) return toast("Enter a discount between 1 and 90%");
    updateSite({ promos: [...site.promos, { code, percent }] });
    setNewPromo({ code: "", percent: "10" });
    return toast(`Code ${code} added`);
  };

  return (
    <>
      <section className="panel" style={{ marginBottom: 24 }}>
        <h2>Promo codes</h2>
        <p className="panel-sub">Codes customers can enter in the bag. Each code gives a percent off the subtotal.</p>

        <div className="promo-list">
          {site.promos.map((p, i) => (
            <div className="promo-item" key={i}>
              <div className="field">
                <label htmlFor={`promo-code-${i}`}>Code</label>
                <input
                  id={`promo-code-${i}`}
                  type="text"
                  value={p.code}
                  onChange={(e) => setPromo(i, { code: e.target.value.toUpperCase() })}
                />
              </div>
              <div className="field">
                <label htmlFor={`promo-pct-${i}`}>Percent off</label>
                <input
                  id={`promo-pct-${i}`}
                  type="number"
                  value={p.percent}
                  onChange={(e) => setPromo(i, { percent: Number(e.target.value) || 0 })}
                />
              </div>
              <button type="button" className="mini-btn danger" onClick={() => removePromo(i)}>
                Remove
              </button>
            </div>
          ))}
          {site.promos.length === 0 && <div className="note-box">No promo codes yet.</div>}
        </div>

        <form className="promo-item" onSubmit={addPromo}>
          <div className="field">
            <label htmlFor="new-promo-code">New code</label>
            <input
              id="new-promo-code"
              type="text"
              placeholder="ZARMAHE20"
              value={newPromo.code}
              onChange={(e) => setNewPromo((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
            />
          </div>
          <div className="field">
            <label htmlFor="new-promo-pct">Percent off</label>
            <input
              id="new-promo-pct"
              type="number"
              value={newPromo.percent}
              onChange={(e) => setNewPromo((p) => ({ ...p, percent: e.target.value }))}
            />
          </div>
          <button type="submit" className="mini-btn">
            <Plus style={{ width: 12, height: 12 }} /> Add Code
          </button>
        </form>
      </section>

      <section className="panel">
        <h2>Shipping</h2>
        <p className="panel-sub">Control the free-shipping goal and the flat fee used at checkout.</p>
        <div className="editor-grid">
          <TextField
            id="ship-threshold"
            label="Free shipping over (₹)"
            type="number"
            value={String(site.freeShippingThreshold)}
            onChange={(v) => updateSite({ freeShippingThreshold: Math.max(0, Number(v) || 0) })}
            hint="Set 0 to make every order free to ship."
          />
          <TextField
            id="ship-fee"
            label="Flat shipping fee (₹)"
            type="number"
            value={String(site.shippingFee)}
            onChange={(v) => updateSite({ shippingFee: Math.max(0, Number(v) || 0) })}
          />
        </div>
      </section>
    </>
  );
}

/* ================= SETTINGS ================= */
function SettingsAdmin() {
  const { adminCreds, updateAdminProfile, changeAdminPassword, resetAllData } = useShop();
  const [profile, setProfile] = useState({ name: adminCreds.name, email: adminCreds.email });
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [resetStep, setResetStep] = useState(false);

  const saveProfile = (e) => {
    e.preventDefault();
    const res = updateAdminProfile(profile);
    setProfileErr(res.ok ? "" : res.error);
    setProfileMsg(res.ok ? "Admin profile saved" : "");
  };

  const savePassword = (e) => {
    e.preventDefault();
    setPwMsg("");
    if (pw.next.length < 6) {
      setPwErr("New password must be at least 6 characters.");
      return;
    }
    if (pw.confirm !== pw.next) {
      setPwErr("The new passwords do not match.");
      return;
    }
    const res = changeAdminPassword(pw.current, pw.next);
    if (!res.ok) {
      setPwErr(res.error);
      return;
    }
    setPwErr("");
    setPwMsg("Admin password changed");
    setPw({ current: "", next: "", confirm: "" });
  };

  return (
    <>
      <section className="panel" style={{ marginBottom: 24 }}>
        <h2>Admin details</h2>
        <p className="panel-sub">The name and email used in the admin panel.</p>
        <form className="form-stack" onSubmit={saveProfile} noValidate style={{ maxWidth: 480 }}>
          <div className="field">
            <label htmlFor="set-name">Name</label>
            <input
              id="set-name"
              type="text"
              value={profile.name}
              onChange={(e) => {
                setProfile((p) => ({ ...p, name: e.target.value }));
                setProfileMsg("");
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="set-email">Login email</label>
            <input
              id="set-email"
              type="email"
              value={profile.email}
              onChange={(e) => {
                setProfile((p) => ({ ...p, email: e.target.value }));
                setProfileMsg("");
              }}
            />
          </div>
          {profileErr && <p className="field-error">{profileErr}</p>}
          <div className="form-actions">
            <button type="submit" className="btn btn-gold btn-sm">
              Save Profile
            </button>
            {profileMsg && <span className="form-ok">{profileMsg}</span>}
          </div>
        </form>
      </section>

      <section className="panel" style={{ marginBottom: 24 }}>
        <h2>Change admin password</h2>
        <p className="panel-sub">Use at least 6 characters.</p>
        <form className="form-stack" onSubmit={savePassword} noValidate style={{ maxWidth: 480 }}>
          <div className="field">
            <label htmlFor="set-cur">Current password</label>
            <input
              id="set-cur"
              type="password"
              autoComplete="current-password"
              value={pw.current}
              onChange={(e) => {
                setPw((p) => ({ ...p, current: e.target.value }));
                setPwErr("");
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="set-new">New password</label>
            <input
              id="set-new"
              type="password"
              autoComplete="new-password"
              value={pw.next}
              onChange={(e) => {
                setPw((p) => ({ ...p, next: e.target.value }));
                setPwErr("");
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="set-conf">Confirm new password</label>
            <input
              id="set-conf"
              type="password"
              autoComplete="new-password"
              value={pw.confirm}
              onChange={(e) => {
                setPw((p) => ({ ...p, confirm: e.target.value }));
                setPwErr("");
              }}
            />
          </div>
          {pwErr && <p className="field-error">{pwErr}</p>}
          <div className="form-actions">
            <button type="submit" className="btn btn-gold btn-sm">
              Update Password
            </button>
            {pwMsg && (
              <span className="form-ok">
                <Check style={{ width: 14, height: 14, display: "inline", verticalAlign: "-2px", marginRight: 6 }} />
                {pwMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      <section className="panel danger-zone">
        <h2>Reset all data</h2>
        <p className="panel-sub">
          This removes every change in this browser: products, collections, content, orders, customers, promo codes
          and the admin login go back to the default. This cannot be undone.
        </p>
        {resetStep ? (
          <div className="admin-actions">
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => {
                resetAllData();
                setResetStep(false);
                setProfile({ name: DEFAULT_ADMIN.name, email: DEFAULT_ADMIN.email });
                setPw({ current: "", next: "", confirm: "" });
              }}
            >
              Yes, Reset Everything
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setResetStep(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setResetStep(true)}>
            Reset All Data
          </button>
        )}
      </section>
    </>
  );
}
