import { useState } from "react";
import { Link } from "react-router-dom";
import { useShop } from "../store";
import { formatINR } from "../data/products";
import { Bag, Check, Heart, Lock, Pin, Plus, Trash, User } from "../components/icons";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const EMPTY_AUTH = { name: "", email: "", phone: "", password: "", confirm: "" };
const EMPTY_ADDR = { label: "Home", name: "", phone: "", line: "", city: "", pin: "", isDefault: false };

export default function Account() {
  const { account } = useShop();

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div className="crumb">
            <Link to="/">Home</Link>
            <i>✦</i>
            <span>Account</span>
          </div>
          <h1>
            {account ? (
              <>
                Welcome back, <em>{account.name.split(" ")[0]}</em>
              </>
            ) : (
              <>
                Your <em>account</em>
              </>
            )}
          </h1>
          <p>
            {account
              ? "Your orders, addresses and details — kept together in one quiet place."
              : "Sign in to see your orders, save delivery addresses and check out faster."}
          </p>
          <div className="rule" />
        </div>

        {account ? <Dashboard account={account} /> : <AuthView />}
      </div>
    </div>
  );
}

/* ================= AUTH ================= */
function AuthView() {
  const { login, register, toast } = useShop();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(EMPTY_AUTH);
  const [errors, setErrors] = useState({});

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key] || errors.form) setErrors((p) => ({ ...p, [key]: undefined, form: undefined }));
  };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Please enter a valid email";
    if (!form.password) next.password = "Please enter your password";
    if (mode === "register") {
      if (form.name.trim().length < 2) next.name = "Please enter your full name";
      if (form.phone.trim() && !/^[0-9]{10}$/.test(form.phone.replace(/\D/g, ""))) {
        next.phone = "Enter a 10-digit phone number";
      }
      if (form.password.length < 6) next.password = "Use at least 6 characters";
      if (form.confirm !== form.password) next.confirm = "Passwords do not match";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const result =
      mode === "login"
        ? login({ email: form.email, password: form.password })
        : register({ name: form.name, email: form.email, phone: form.phone, password: form.password });

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }
    toast(mode === "login" ? `Welcome back, ${result.user.name.split(" ")[0]}` : "Your account is ready");
  };

  return (
    <div className="account-auth">
      <div className="auth-tabs" role="tablist" aria-label="Account">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          className={`auth-tab ${mode === "login" ? "active" : ""}`}
          onClick={() => switchMode("login")}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          className={`auth-tab ${mode === "register" ? "active" : ""}`}
          onClick={() => switchMode("register")}
        >
          Create Account
        </button>
      </div>

      <form className="form-stack" onSubmit={submit} noValidate>
        {mode === "register" && (
          <div className="field">
            <label htmlFor="acc-name">Full name</label>
            <input
              id="acc-name"
              type="text"
              value={form.name}
              onChange={setField("name")}
              autoComplete="name"
              className={errors.name ? "invalid" : ""}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>
        )}
        <div className="field">
          <label htmlFor="acc-email">Email</label>
          <input
            id="acc-email"
            type="email"
            value={form.email}
            onChange={setField("email")}
            autoComplete="email"
            className={errors.email ? "invalid" : ""}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        {mode === "register" && (
          <div className="field">
            <label htmlFor="acc-phone">Phone (optional)</label>
            <input
              id="acc-phone"
              type="tel"
              value={form.phone}
              onChange={setField("phone")}
              autoComplete="tel"
              className={errors.phone ? "invalid" : ""}
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>
        )}
        <div className="field">
          <label htmlFor="acc-pass">Password</label>
          <input
            id="acc-pass"
            type="password"
            value={form.password}
            onChange={setField("password")}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className={errors.password ? "invalid" : ""}
          />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>
        {mode === "register" && (
          <div className="field">
            <label htmlFor="acc-confirm">Confirm password</label>
            <input
              id="acc-confirm"
              type="password"
              value={form.confirm}
              onChange={setField("confirm")}
              autoComplete="new-password"
              className={errors.confirm ? "invalid" : ""}
            />
            {errors.confirm && <span className="field-error">{errors.confirm}</span>}
          </div>
        )}

        {errors.form && <p className="field-error">{errors.form}</p>}

        <button type="submit" className="btn btn-gold btn-block" style={{ marginTop: 6 }}>
          {mode === "login" ? "Sign In" : "Create Account"}
        </button>
      </form>

      <p className="note-box" style={{ marginTop: 22 }}>
        Demo account: details stay in this browser only. Do not use a real password.
      </p>
    </div>
  );
}

/* ================= DASHBOARD ================= */
function Dashboard({ account }) {
  const { logout, orders, wishlist, toast } = useShop();
  const [tab, setTab] = useState("profile");

  const myOrders = orders.filter(
    (o) => o.accountEmail && o.accountEmail.toLowerCase() === account.email.toLowerCase()
  );
  const spent = myOrders.filter((o) => o.status !== "Cancelled").reduce((sum, o) => sum + o.total, 0);

  const TABS = [
    { id: "profile", label: "Profile", icon: User },
    { id: "orders", label: "My Orders", icon: Bag, count: myOrders.length },
    { id: "addresses", label: "Addresses", icon: Pin, count: (account.addresses || []).length },
    { id: "security", label: "Security", icon: Lock },
  ];

  return (
    <div className="account-layout">
      <aside className="side-card">
        <div className="side-user">
          <span className="side-avatar">{account.name.trim().charAt(0).toUpperCase()}</span>
          <div>
            <strong>{account.name}</strong>
            <small>{account.email}</small>
          </div>
        </div>
        <nav className="side-tabs" aria-label="Account sections">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`side-tab ${tab === t.id ? "active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                <span>
                  <Icon style={{ width: 15, height: 15, display: "inline", marginRight: 10, verticalAlign: "-2px" }} />
                  {t.label}
                </span>
                {typeof t.count === "number" && t.count > 0 && <b>{t.count}</b>}
              </button>
            );
          })}
        </nav>
        <div className="side-meta">
          Member since {formatDate(account.createdAt)}
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm btn-block"
          style={{ marginTop: 16 }}
          onClick={() => {
            logout();
            toast("You are signed out");
          }}
        >
          Sign Out
        </button>
      </aside>

      <div className="account-main">
        {tab === "profile" && (
          <ProfileTab
            account={account}
            stats={{ orders: myOrders.length, spent, wishlist: wishlist.length }}
          />
        )}
        {tab === "orders" && <OrdersTab orders={myOrders} />}
        {tab === "addresses" && <AddressesTab addresses={account.addresses || []} />}
        {tab === "security" && <SecurityTab />}
      </div>
    </div>
  );
}

function ProfileTab({ account, stats }) {
  const { updateProfile, toast } = useShop();
  const [form, setForm] = useState({ name: account.name, email: account.email, phone: account.phone || "" });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setSaved(false);
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Please enter a valid email";
    if (form.phone.trim() && !/^[0-9]{10}$/.test(form.phone.replace(/\D/g, ""))) {
      next.phone = "Enter a 10-digit phone number";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const res = updateProfile(form);
    if (!res.ok) {
      setErrors({ form: res.error });
      return;
    }
    setSaved(true);
    toast("Profile saved");
  };

  return (
    <section className="panel">
      <h2>Your details</h2>
      <p className="panel-sub">Keep your name, email and phone up to date so orders reach you quickly.</p>

      <div className="stat-grid" style={{ marginBottom: 26 }}>
        <div className="stat-card">
          <strong>{stats.orders}</strong>
          <span>Orders</span>
        </div>
        <div className="stat-card">
          <strong>{formatINR(stats.spent)}</strong>
          <span>Total spent</span>
        </div>
        <div className="stat-card">
          <strong>{stats.wishlist}</strong>
          <span>Saved pieces</span>
        </div>
      </div>

      <form className="form-stack" onSubmit={submit} noValidate>
        <div className="field-row">
          <div className="field">
            <label htmlFor="pf-name">Full name</label>
            <input id="pf-name" type="text" value={form.name} onChange={setField("name")} className={errors.name ? "invalid" : ""} />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>
          <div className="field">
            <label htmlFor="pf-phone">Phone</label>
            <input id="pf-phone" type="tel" value={form.phone} onChange={setField("phone")} className={errors.phone ? "invalid" : ""} />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>
        </div>
        <div className="field">
          <label htmlFor="pf-email">Email</label>
          <input id="pf-email" type="email" value={form.email} onChange={setField("email")} className={errors.email ? "invalid" : ""} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        {errors.form && <p className="field-error">{errors.form}</p>}
        <div className="form-actions">
          <button type="submit" className="btn btn-gold btn-sm">
            Save Changes
          </button>
          {saved && (
            <span className="form-ok">
              <Check style={{ width: 14, height: 14, display: "inline", verticalAlign: "-2px", marginRight: 6 }} />
              Saved
            </span>
          )}
          <Link to="/wishlist" className="link-arrow" style={{ marginLeft: "auto" }}>
            <Heart style={{ width: 14, height: 14 }} /> View wishlist
          </Link>
        </div>
      </form>
    </section>
  );
}

function OrdersTab({ orders }) {
  return (
    <section className="panel">
      <h2>My orders</h2>
      <p className="panel-sub">Every order placed while signed in shows here with its latest status.</p>

      {orders.length === 0 ? (
        <div className="empty" style={{ padding: "40px 10px" }}>
          <Bag style={{ width: 42, height: 42, color: "rgba(201,162,75,.55)", margin: "0 auto 18px" }} />
          <h3>No orders yet</h3>
          <p>When you place an order while signed in, you can track it here.</p>
          <Link to="/collections" className="btn btn-gold btn-sm">
            Explore the Collection
          </Link>
        </div>
      ) : (
        orders.map((o) => (
          <article className="order-card" key={o.number}>
            <div className="order-head">
              <div>
                <strong>{o.number}</strong>
                <div className="order-date">{formatDate(o.date)}</div>
              </div>
              <span className={`pill ${o.status.toLowerCase()}`}>{o.status}</span>
            </div>
            {o.items.map((it) => (
              <div className="order-item" key={`${o.number}-${it.id}-${it.size}`}>
                <img src={it.image} alt="" />
                <div>
                  <Link to={`/product/${it.id}`} style={{ color: "var(--ivory)" }}>
                    {it.name}
                  </Link>
                  <small>
                    {it.category}
                    {it.size !== "Default" ? ` · ${it.size}` : ""} · Qty {it.qty}
                  </small>
                </div>
                <span>{formatINR(it.lineTotal)}</span>
              </div>
            ))}
            <div className="order-total">
              <span>Total</span>
              <span>{formatINR(o.total)}</span>
            </div>
          </article>
        ))
      )}
    </section>
  );
}

function AddressesTab({ addresses }) {
  const { addAddress, updateAddress, removeAddress, setDefaultAddress } = useShop();
  const [editing, setEditing] = useState(null); // null | "new" | address id
  const [form, setForm] = useState(EMPTY_ADDR);
  const [errors, setErrors] = useState({});
  const [confirmId, setConfirmId] = useState(null);

  const openNew = () => {
    setForm(EMPTY_ADDR);
    setErrors({});
    setEditing("new");
  };

  const openEdit = (addr) => {
    setForm({ ...EMPTY_ADDR, ...addr });
    setErrors({});
    setEditing(addr.id);
  };

  const setField = (key) => (e) => {
    const value = key === "isDefault" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "Enter the full name";
    if (!/^[0-9]{10}$/.test(form.phone.replace(/\D/g, ""))) next.phone = "Enter a 10-digit phone number";
    if (form.line.trim().length < 6) next.line = "Enter the street address";
    if (form.city.trim().length < 2) next.city = "Enter the city";
    if (!/^[0-9]{6}$/.test(form.pin.trim())) next.pin = "Enter a 6-digit PIN code";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      label: form.label.trim() || "Home",
      name: form.name.trim(),
      phone: form.phone.trim(),
      line: form.line.trim(),
      city: form.city.trim(),
      pin: form.pin.trim(),
      isDefault: Boolean(form.isDefault),
    };
    if (editing === "new") addAddress(payload);
    else updateAddress(editing, payload);
    setEditing(null);
  };

  return (
    <section className="panel">
      <div className="panel-title-row">
        <div>
          <h2>Delivery addresses</h2>
          <p className="panel-sub">Save the places you send gifts to, and pick a default.</p>
        </div>
        {editing === null && (
          <button type="button" className="btn btn-outline btn-sm" onClick={openNew}>
            <Plus style={{ width: 14, height: 14 }} /> Add Address
          </button>
        )}
      </div>

      {editing !== null && (
        <form className="editor-card" onSubmit={submit} noValidate>
          <h3>{editing === "new" ? "New address" : "Edit address"}</h3>
          <div className="editor-grid">
            <div className="field">
              <label htmlFor="ad-label">Label</label>
              <input id="ad-label" type="text" placeholder="Home, Office…" value={form.label} onChange={setField("label")} />
            </div>
            <div className="field">
              <label htmlFor="ad-name">Full name</label>
              <input id="ad-name" type="text" value={form.name} onChange={setField("name")} className={errors.name ? "invalid" : ""} />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
            <div className="field">
              <label htmlFor="ad-phone">Phone</label>
              <input id="ad-phone" type="tel" value={form.phone} onChange={setField("phone")} className={errors.phone ? "invalid" : ""} />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
            <div className="field">
              <label htmlFor="ad-city">City</label>
              <input id="ad-city" type="text" value={form.city} onChange={setField("city")} className={errors.city ? "invalid" : ""} />
              {errors.city && <span className="field-error">{errors.city}</span>}
            </div>
            <div className="field full">
              <label htmlFor="ad-line">Street address</label>
              <input id="ad-line" type="text" value={form.line} onChange={setField("line")} className={errors.line ? "invalid" : ""} />
              {errors.line && <span className="field-error">{errors.line}</span>}
            </div>
            <div className="field">
              <label htmlFor="ad-pin">PIN code</label>
              <input id="ad-pin" type="text" value={form.pin} onChange={setField("pin")} className={errors.pin ? "invalid" : ""} />
              {errors.pin && <span className="field-error">{errors.pin}</span>}
            </div>
            <label className="check-field" htmlFor="ad-default">
              <input id="ad-default" type="checkbox" checked={form.isDefault} onChange={setField("isDefault")} />
              Make this my default address
            </label>
          </div>
          <div className="editor-foot">
            <button type="submit" className="btn btn-gold btn-sm">
              Save Address
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 && editing === null ? (
        <div className="note-box">No saved addresses yet. Add one here, and checkout will be quicker next time.</div>
      ) : (
        <div className="addr-grid">
          {addresses.map((a) => (
            <article className={`addr-card ${a.isDefault ? "default" : ""}`} key={a.id}>
              <div className="addr-head">
                <strong>{a.label}</strong>
                {a.isDefault && <span className="pill">Default</span>}
              </div>
              <div>{a.name}</div>
              <div>{a.line}</div>
              <div>
                {a.city} — {a.pin}
              </div>
              <div className="order-date">{a.phone}</div>
              <div className="addr-actions">
                <button type="button" className="mini-btn" onClick={() => openEdit(a)}>
                  Edit
                </button>
                {!a.isDefault && (
                  <button type="button" className="mini-btn" onClick={() => setDefaultAddress(a.id)}>
                    Make Default
                  </button>
                )}
                {confirmId === a.id ? (
                  <button
                    type="button"
                    className="mini-btn danger"
                    onClick={() => {
                      removeAddress(a.id);
                      setConfirmId(null);
                    }}
                  >
                    Confirm Delete
                  </button>
                ) : (
                  <button type="button" className="mini-btn danger" onClick={() => setConfirmId(a.id)}>
                    <Trash style={{ width: 12, height: 12, display: "inline", verticalAlign: "-1px" }} /> Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function SecurityTab() {
  const { changePassword, toast } = useShop();
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setSaved(false);
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.current) errs.current = "Enter your current password";
    if (form.next.length < 6) errs.next = "Use at least 6 characters";
    if (form.confirm !== form.next) errs.confirm = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    const res = changePassword(form.current, form.next);
    if (!res.ok) {
      setErrors({ current: res.error });
      return;
    }
    setForm({ current: "", next: "", confirm: "" });
    setSaved(true);
    toast("Password changed");
  };

  return (
    <section className="panel">
      <h2>Security</h2>
      <p className="panel-sub">Change the password you use to sign in on this browser.</p>
      <form className="form-stack" onSubmit={submit} noValidate style={{ maxWidth: 420 }}>
        <div className="field">
          <label htmlFor="se-current">Current password</label>
          <input id="se-current" type="password" value={form.current} onChange={setField("current")} autoComplete="current-password" className={errors.current ? "invalid" : ""} />
          {errors.current && <span className="field-error">{errors.current}</span>}
        </div>
        <div className="field">
          <label htmlFor="se-next">New password</label>
          <input id="se-next" type="password" value={form.next} onChange={setField("next")} autoComplete="new-password" className={errors.next ? "invalid" : ""} />
          {errors.next && <span className="field-error">{errors.next}</span>}
        </div>
        <div className="field">
          <label htmlFor="se-confirm">Confirm new password</label>
          <input id="se-confirm" type="password" value={form.confirm} onChange={setField("confirm")} autoComplete="new-password" className={errors.confirm ? "invalid" : ""} />
          {errors.confirm && <span className="field-error">{errors.confirm}</span>}
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-gold btn-sm">
            Update Password
          </button>
          {saved && <span className="form-ok">Password updated</span>}
        </div>
      </form>
    </section>
  );
}
