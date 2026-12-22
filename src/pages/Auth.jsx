import { useState } from "react";
import { Link } from "react-router-dom";
import { useShop } from "../store";
import { getAllImages } from "../data/products";
import { ArrowRight } from "../components/icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY_FORM = { name: "", email: "", password: "" };

export default function Auth() {
  const { user, signIn, signUp, signOut, toast } = useShop();
  const images = getAllImages();
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: "" }));
  };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setShowPw(false);
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (mode === "signup" && form.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Please enter a valid email address.";
    if (form.password.length < 6) next.password = "Use at least 6 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const email = form.email.trim().toLowerCase();
    if (mode === "signup") {
      const name = form.name.trim();
      signUp({ name, email });
      toast(`Welcome to ZARMAHÉ, ${name.split(" ")[0]}`);
    } else {
      signIn({ email });
      toast("Signed in. Your details stay on this device.");
    }
    setForm(EMPTY_FORM);
  };

  const handleSignOut = () => {
    signOut();
    switchMode("signin");
    toast("Signed out.");
  };

  const initials = (user?.name || "Guest")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const firstName = (user?.name || "Guest").split(/\s+/)[0];

  return (
    <section className="auth">
      <div className="container">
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

            {user ? (
              <>
                <div className="auth-monogram">{initials}</div>
                <h1>
                  Signed in as <em>{firstName}</em>
                </h1>
                <p className="auth-lede">{user.email}</p>

                <div className="auth-links">
                  <Link to="/collections">
                    Continue shopping <ArrowRight />
                  </Link>
                  <Link to="/wishlist">
                    Saved pieces <ArrowRight />
                  </Link>
                  <Link to="/about">
                    Our story <ArrowRight />
                  </Link>
                </div>

                <button type="button" className="btn btn-outline btn-block" onClick={handleSignOut}>
                  Sign out
                </button>
              </>
            ) : (
              <>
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
                        <button
                          type="button"
                          className="auth-forgot"
                          onClick={() => toast("Password reset is not set up yet. Write to concierge@zarmahe.example.")}
                        >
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

                  <button className="btn btn-gold btn-block" type="submit">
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
                  Need help signing in? Write to{" "}
                  <a href="mailto:concierge@zarmahe.example">concierge@zarmahe.example</a> or call +91 183 234 5678, Mon to Sat,
                  10am to 7pm IST.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
