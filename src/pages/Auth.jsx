import { useState } from "react";
import { Link } from "react-router-dom";
import { useShop } from "../store";
import { formatINR, getAllImages } from "../data/products";
import { ArrowRight, Bag, Check, Heart, Lock, Pin, Plus, Trash, User } from "../components/icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY_FORM = { name: "", email: "", password: "" };
const EMPTY_ADDR = { label: "Home", name: "", phone: "", line: "", city: "", pin: "", isDefault: false };

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Auth() {
  const { account, recoveryMode } = useShop();
  const images = getAllImages();

  return (
    <section className="auth">
      <div className="container">
        {recoveryMode ? (
          <ResetPasswordPanel />
        ) : account ? (
          <div className="account-shell">
            <div className="account-hero">
              <div className="eyebrow">My Account</div>
              <div className="account-hero-row">
                <div className="auth-monogram">{initialsOf(account.name)}</div>
                <div>
                  <h1>
                    Signed in as <em>{account.name.trim().split(/\s+/)[0]}</em>
                  </h1>
                  <p className="auth-lede">{account.email}</p>
                </div>
              </div>
            </div>
            <Dashboard account={account} />
          </div>
        ) : (
          <AuthPanel images={images} />
        )}
      </div>
    </section>
  );
}

function ResetPasswordPanel() {
  const { completePasswordReset, cancelPasswordReset, toast } = useShop();
  const [form, setForm] = useState({ next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key] || errors.form) setErrors((er) => ({ ...er, [key]: "", form: "" }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.next.length < 6) next.next = "Use at least 6 characters.";
    if (form.confirm !== form.next) next.confirm = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    const res = await completePasswordReset(form.next);
    setBusy(false);
    if (!res.ok) {
      setErrors({ form: res.error });
      return;
    }
    toast("Password updated. You are signed in.");
  };

  return (
    <div className="auth-wrap auth-wrap-single">
      <div className="auth-panel">
        <div className="eyebrow">Account security</div>
        <h1>
          Set a <em>new password</em>
        </h1>
        <p className="auth-lede">You opened the password reset link. Choose a new password to finish.</p>
        <form className="auth-form" onSubmit={submit} noValidate style={{ marginTop: 22 }}>
          <div className="field">
            <label htmlFor="rp-next">New password</label>
            <input
              id="rp-next"
              type="password"
              autoComplete="new-password"
              value={form.next}
              onChange={setField("next")}
              className={errors.next ? "invalid" : ""}
            />
            {errors.next && <span className="field-error">{errors.next}</span>}
          </div>
          <div className="field">
            <label htmlFor="rp-confirm">Confirm new password</label>
            <input
              id="rp-confirm"
              type="password"
              autoComplete="new-password"
              value={form.confirm}
              onChange={setField("confirm")}
              className={errors.confirm ? "invalid" : ""}
            />
            {errors.confirm && <span className="field-error">{errors.confirm}</span>}
          </div>
          {errors.form && <p className="field-error">{errors.form}</p>}
          <button className="btn btn-gold btn-block" type="submit" disabled={busy}>
            Save new password
            <ArrowRight style={{ width: 15, height: 15 }} />
          </button>
        </form>
        <p className="auth-switch">
          <button type="button" onClick={() => cancelPasswordReset()}>
            Cancel and sign out
          </button>
        </p>
      </div>
    </div>
  );
}

function initialsOf(name) {
  return (name || "Guest")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/* ================= SIGN IN / CREATE ACCOUNT ================= */
function AuthPanel({ images }) {
  const {
    login,
    register,
    loginWithGoogle,
    resetPassword,
    toast,
    authEnabled,
  } = useShop();
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);
  const [ageConsent, setAgeConsent] = useState(false);

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key] || errors.form) setErrors((er) => ({ ...er, [key]: "", form: "" }));
  };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setNotice("");
    setShowPw(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (mode === "signup" && form.name.trim().length < 2) next.name = "Please enter your full name.";
    if (mode === "signup" && !consent) next.consent = "Please agree to the Terms and Privacy Policy.";
    if (mode === "signup" && !ageConsent)
      next.age = "Please confirm you are 18 or older, or have a parent or guardian's consent.";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Please enter a valid email address.";
    if (form.password.length < 6) next.password = "Use at least 6 characters.";
    setErrors(next);
    setNotice("");
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    const result =
      mode === "signup"
        ? await register({ name: form.name, email: form.email, password: form.password })
        : await login({ email: form.email, password: form.password });
    setBusy(false);

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }
    if (result.message) {
      setNotice(result.message);
      toast(result.message);
      setForm(EMPTY_FORM);
      return;
    }
    toast(
      mode === "signup"
        ? `Welcome to ZARMAHÉ, ${(result.user.name || "friend").split(" ")[0]}`
        : `Welcome back, ${(result.user.name || "friend").split(" ")[0]}`
    );
    setForm(EMPTY_FORM);
  };

  const google = async () => {
    setErrors({});
    setNotice("");
    setBusy(true);
    const res = await loginWithGoogle();
    if (!res.ok) {
      setBusy(false);
      setErrors({ form: res.error });
    }
    // When it works, the browser goes to Google and comes back signed in.
  };

  const forgot = async () => {
    setErrors((er) => ({ ...er, email: "", form: "" }));
    const res = await resetPassword(form.email);
    if (!res.ok) {
      setErrors((er) => ({ ...er, email: res.error }));
      return;
    }
    toast(`Password reset link sent to ${form.email.trim()}.`);
  };

  return (
    <div className="auth-wrap">
      <div className="auth-media" style={{ backgroundImage: `url(${images.hands})` }}>
        <div className="auth-media-overlay" />
        <div className="auth-media-copy">
          <span>From the atelier</span>
          <p>Each piece is packed by hand in Amritsar and sent insured to your door.</p>
        </div>
      </div>

      <div className="auth-panel">
        <div className="eyebrow">My Account</div>

        {!authEnabled && (
          <p className="note-box" style={{ marginBottom: 18 }}>
            Sign in is not set up yet. Add the Supabase values to switch it on.
          </p>
        )}

        {mode === "signin" ? (
          <>
            <h1>
              Sign in to <em>ZARMAHÉ</em>
            </h1>
            <p className="auth-lede">Pick up your saved pieces and keep your orders in one place.</p>
          </>
        ) : (
          <>
            <h1>
              Create your <em>account</em>
            </h1>
            <p className="auth-lede">Keep your wishlist and checkout details ready for the next visit.</p>
          </>
        )}

        <button type="button" className="auth-google" onClick={google} disabled={busy}>
          <GoogleMark /> Continue with Google
        </button>
        <div className="auth-or">
          <span>or</span>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Account options">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            className={mode === "signin" ? "on" : ""}
            onClick={() => switchMode("signin")}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            className={mode === "signup" ? "on" : ""}
            onClick={() => switchMode("signup")}
          >
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={submit} noValidate>
          {mode === "signup" && (
            <div className="field">
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={setField("name")}
                className={errors.name ? "invalid" : ""}
                placeholder="Simran Kaur"
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={setField("email")}
              className={errors.email ? "invalid" : ""}
              placeholder="you@email.com"
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field">
            <div className="auth-label-row">
              <label htmlFor="auth-password">Password</label>
              {mode === "signin" ? (
                <button type="button" className="auth-forgot" onClick={forgot}>
                  Forgot password?
                </button>
              ) : (
                <span className="auth-hint">At least 6 characters</span>
              )}
            </div>
            <div className="auth-pw">
              <input
                id="auth-password"
                type={showPw ? "text" : "password"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={form.password}
                onChange={setField("password")}
                className={errors.password ? "invalid" : ""}
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"}>
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          {errors.form && <p className="field-error">{errors.form}</p>}
          {notice && <p className="form-ok">{notice}</p>}

          {mode === "signup" && (
            <>
              <label className="check-field" style={{ marginBottom: 14 }}>
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                I agree to the <Link to="/terms">Terms of Service</Link> and{" "}
                <Link to="/privacy">Privacy Policy</Link>.
              </label>
              {errors.consent && <span className="field-error">{errors.consent}</span>}
              <label className="check-field" style={{ marginBottom: 14 }}>
                <input type="checkbox" checked={ageConsent} onChange={(e) => setAgeConsent(e.target.checked)} />
                I am 18 or older, or I have a parent or guardian&apos;s consent.
              </label>
              {errors.age && <span className="field-error">{errors.age}</span>}
            </>
          )}

          <button className="btn btn-gold btn-block" type="submit" disabled={busy}>
            {mode === "signin" ? "Sign in" : "Create account"}
            <ArrowRight style={{ width: 15, height: 15 }} />
          </button>
        </form>

        <p className="auth-switch">
          {mode === "signin" ? (
            <>
              New to ZARMAHÉ?{" "}
              <button type="button" onClick={() => switchMode("signup")}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button type="button" onClick={() => switchMode("signin")}>
                Sign in
              </button>
            </>
          )}
        </p>

        <p className="auth-note">
          Sign in runs through Supabase. Google and email are handled there, and your password is never stored
          in this browser. Need help signing in? Write to{" "}
          <a href="mailto:concierge@zarmahe.example">concierge@zarmahe.example</a> or call +91 183 234 5678, Mon to
          Sat, 10am to 7pm IST.
        </p>
      </div>
    </div>
  );
}

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.5 2.9-2.2 5.4-4.7 7l7.6 5.9c4.4-4.1 6.9-10.1 6.9-17.4z" />
    <path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.6 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.8 2.3-8.3 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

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
        <div className="side-meta">Member since {formatDate(account.createdAt)}</div>
        <button
          type="button"
          className="btn btn-outline btn-sm btn-block"
          style={{ marginTop: 16 }}
          onClick={() => {
            logout();
            toast("Signed out.");
          }}
        >
          Sign out
        </button>
      </aside>

      <div className="account-main">
        {tab === "profile" && (
          <ProfileTab account={account} stats={{ orders: myOrders.length, spent, wishlist: wishlist.length }} />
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

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your full name";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Please enter a valid email";
    if (form.phone.trim() && !/^[0-9]{10}$/.test(form.phone.replace(/\D/g, ""))) {
      next.phone = "Enter a 10-digit phone number";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const res = await updateProfile(form);
    if (!res.ok) {
      setErrors({ form: res.error });
      return;
    }
    setSaved(true);
    toast(res.message || "Profile saved");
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
          <Bag style={{ width: 42, height: 42, color: "rgba(181, 154, 118,.55)", margin: "0 auto 18px" }} />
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
  const { changePassword, logout, clearCart, clearWishlist, toast } = useShop();
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setSaved(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.current) errs.current = "Enter your password";
    if (form.next.length < 6) errs.next = "Use at least 6 characters";
    if (form.confirm !== form.next) errs.confirm = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    const res = await changePassword(form.current, form.next);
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
      <p className="panel-sub">Set a new password. Use the same email and password to sign in on any device.</p>
      <form className="form-stack" onSubmit={submit} noValidate style={{ maxWidth: 420 }}>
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

      <div className="delete-account" style={{ marginTop: 32, paddingTop: 24, borderTop: "1px solid rgba(0,0,0,0.08)" }}>
        <h3>Delete my data</h3>
        <p className="panel-sub">
          This clears your cart and wishlist on this device and signs you out. To fully delete your account and
          stored personal data, email <a href="mailto:concierge@zarmahe.example">concierge@zarmahe.example</a>.
        </p>
        <button
          type="button"
          className="mini-btn danger"
          onClick={() => {
            clearCart();
            clearWishlist();
            logout();
            toast("Signed out. Your cart and wishlist were cleared on this device.");
          }}
        >
          Clear my data and sign out
        </button>
      </div>
    </section>
  );
}
