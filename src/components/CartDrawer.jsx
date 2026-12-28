import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "../store";
import { formatINR } from "../data/products";
import { Close, Trash, Bag, Check, ArrowLeft } from "./icons";

const EMPTY_FORM = { name: "", email: "", phone: "", address: "", city: "", pin: "" };

export default function CartDrawer() {
  const { items, count, subtotal, drawerOpen, setDrawerOpen, updateQty, removeItem, toast, site, account, placeOrder: saveOrder } = useShop();
  const [step, setStep] = useState("bag"); // bag | checkout | done
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);
  const [ageOk, setAgeOk] = useState(false);

  const close = () => {
    setDrawerOpen(false);
    window.setTimeout(() => {
      setStep("bag");
      setErrors({});
      setOrder(null);
      setAgeOk(false);
      setPromoError("");
    }, 450);
  };

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  // Always show the bag view when the drawer opens again after an order.
  useEffect(() => {
    if (drawerOpen && step === "done") {
      setStep("bag");
      setOrder(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen]);

  const threshold = Number(site.freeShippingThreshold) || 0;
  const fee = Number(site.shippingFee) || 0;
  const discount = promo ? Math.round(subtotal * promo.rate) : 0;
  const afterDiscount = subtotal - discount;
  const shipping = afterDiscount === 0 || afterDiscount >= threshold ? 0 : fee;
  const total = afterDiscount + shipping;
  const remaining = Math.max(0, threshold - subtotal);
  const progress = threshold > 0 ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 100;

  const applyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    const found = site.promos.find((p) => p.code.toUpperCase() === code && Number(p.percent) > 0);
    if (found) {
      setPromo({ code: found.code, rate: Number(found.percent) / 100 });
      setPromoInput("");
      setPromoError("");
      toast(`Code ${found.code} applied`);
    } else {
      const first = site.promos[0]?.code;
      setPromoError(first ? `That code is not valid. Try ${first}.` : "That code is not valid.");
    }
  };

  const startCheckout = () => {
    if (account) {
      setForm((f) => ({
        ...f,
        name: f.name || account.name || "",
        email: f.email || account.email || "",
        phone: f.phone || account.phone || "",
      }));
    }
    setStep("checkout");
  };

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const placeOrder = (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Please enter a valid email";
    if (!/^[0-9]{10}$/.test(form.phone.replace(/\D/g, ""))) next.phone = "Enter a 10-digit phone number";
    if (form.address.trim().length < 6) next.address = "Please enter your delivery address";
    if (form.city.trim().length < 2) next.city = "Please enter your city";
    if (!/^[0-9]{6}$/.test(form.pin.trim())) next.pin = "Enter a 6-digit PIN code";
    if (!ageOk) next.age = "Please confirm you are 18 or older, or have a parent or guardian's consent.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const created = saveOrder(form, promo ? promo.code : null);
    if (!created) return;
    setOrder({ number: created.number, total: created.total, pieces: count, name: form.name.split(" ")[0], email: form.email });
    setPromo(null);
    setForm(EMPTY_FORM);
    setAgeOk(false);
    setStep("done");
    toast("Order placed — thank you");
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          key="overlay"
          className="drawer-overlay open"
          onClick={close}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        />
      )}
      {drawerOpen && (
        <motion.aside
          key="drawer"
          className="drawer open"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          initial={{ x: "102%" }}
          animate={{ x: 0 }}
          exit={{ x: "102%" }}
          transition={{ type: "tween", duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
        <div className="drawer-head">
          <h2>
            {step === "checkout" && "Checkout"}
            {step === "done" && "Order Confirmed"}
            {step === "bag" && (
              <>
                Your Bag <span>({count})</span>
              </>
            )}
          </h2>
          <button type="button" className="drawer-close" onClick={close} aria-label="Close bag">
            <Close />
          </button>
        </div>

        <div className="drawer-body">
          {/* ---------- Confirmation ---------- */}
          {step === "done" && order && (
            <motion.div
              className="order-done"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                className="order-check"
                initial={{ scale: 0, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 15, delay: 0.08 }}
              >
                <Check />
              </motion.div>
              <h3>Thank you, {order.name}.</h3>
              <p>
                Your order of {order.pieces} {order.pieces === 1 ? "piece" : "pieces"} is confirmed. A receipt is on
                its way to {order.email}.
              </p>
              <div className="order-num">Order {order.number}</div>
              <p>
                Total paid: <b style={{ color: "var(--gold-light)" }}>{formatINR(order.total)}</b>
                <br />
                Insured delivery in 3–5 working days.
              </p>
              <button type="button" className="btn btn-gold btn-block" style={{ marginTop: 22 }} onClick={close}>
                Continue Shopping
              </button>
            </motion.div>
          )}

          {/* ---------- Empty ---------- */}
          {step !== "done" && items.length === 0 && (
            <motion.div
              className="drawer-empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <Bag />
              <h3>Your bag is empty</h3>
              <p>Discover handcrafted gold, pearl and crystal jewellery inspired by Punjab.</p>
              <Link to="/collections" className="btn btn-outline" onClick={close}>
                Explore the Collection
              </Link>
            </motion.div>
          )}

          {/* ---------- Bag list ---------- */}
          {step === "bag" && items.length > 0 && (
            <>
              <div className="ship-box">
                <p>
                  {remaining > 0 ? (
                    <>
                      Add <b>{formatINR(remaining)}</b> more for complimentary insured shipping.
                    </>
                  ) : (
                    <>
                      You have unlocked <b>complimentary insured shipping</b>.
                    </>
                  )}
                </p>
                <div className="ship-track">
                  <motion.div
                    className="ship-fill"
                    initial={false}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>

              <AnimatePresence mode="popLayout">
                {items.map((item) => (
                  <motion.div
                    className="ci"
                    key={`${item.id}-${item.size}`}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <img className="ci-img" src={item.product.image} alt={item.product.name} />
                  <div>
                    <div className="ci-top">
                      <div>
                        <Link to={`/product/${item.id}`} className="ci-name" onClick={close}>
                          {item.product.name}
                        </Link>
                        <div className="ci-meta">
                          {item.product.category}
                          {item.size !== "Default" ? ` · ${item.size}` : ""}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="ci-remove"
                        aria-label={`Remove ${item.product.name}`}
                        onClick={() => removeItem(item.id, item.size)}
                      >
                        <Trash />
                      </button>
                    </div>
                    <div className="ci-bottom">
                      <div className="ci-qty">
                        <button type="button" aria-label="Decrease quantity" onClick={() => updateQty(item.id, item.size, item.qty - 1)}>
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button type="button" aria-label="Increase quantity" onClick={() => updateQty(item.id, item.size, item.qty + 1)}>
                          +
                        </button>
                      </div>
                      <span className="ci-price">{formatINR(item.lineTotal)}</span>
                    </div>
                  </div>
                    </motion.div>
                ))}
              </AnimatePresence>
            </>
          )}

          {/* ---------- Checkout form ---------- */}
          {step === "checkout" && items.length > 0 && (
            <motion.form
              id="checkout-form"
              className="checkout"
              onSubmit={placeOrder}
              noValidate
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <button type="button" className="back-link" onClick={() => setStep("bag")}>
                <ArrowLeft style={{ width: 14, height: 14 }} /> Back to bag
              </button>
              <Field label="Full name" value={form.name} onChange={setField("name")} error={errors.name} autoComplete="name" />
              <div className="field-row">
                <Field label="Email" type="email" value={form.email} onChange={setField("email")} error={errors.email} autoComplete="email" />
                <Field label="Phone" type="tel" value={form.phone} onChange={setField("phone")} error={errors.phone} autoComplete="tel" />
              </div>
              <Field label="Delivery address" value={form.address} onChange={setField("address")} error={errors.address} autoComplete="street-address" />
              <div className="field-row">
                <Field label="City" value={form.city} onChange={setField("city")} error={errors.city} autoComplete="address-level2" />
                <Field label="PIN code" value={form.pin} onChange={setField("pin")} error={errors.pin} autoComplete="postal-code" />
              </div>
              <label className="check-field" htmlFor="co-age">
                <input
                  id="co-age"
                  type="checkbox"
                  checked={ageOk}
                  onChange={(e) => {
                    setAgeOk(e.target.checked);
                    if (errors.age) setErrors((p) => ({ ...p, age: undefined }));
                  }}
                />
                I am 18 or older, or I have a parent or guardian&apos;s consent.
              </label>
              {errors.age && <span className="field-error">{errors.age}</span>}
              <p style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.7 }}>
                This is a demo checkout. No payment is taken and no data leaves your device.
                {!account && (
                  <>
                    {" "}
                    <Link to="/account" onClick={close} style={{ color: "var(--gold-2)", borderBottom: "1px solid rgba(181, 154, 118,.4)" }}>
                      Sign in
                    </Link>{" "}
                    to save this order to your account.
                  </>
                )}
              </p>
            </motion.form>
          )}
        </div>

        {/* ---------- Footer: bag summary ---------- */}
        {step === "bag" && items.length > 0 && (
          <div className="drawer-foot">
            {promo ? (
              <div className="promo-applied">
                <span>Code {promo.code} · −{Math.round(promo.rate * 100)}%</span>
                <button type="button" onClick={() => setPromo(null)}>
                  Remove
                </button>
              </div>
            ) : (
              <form className="promo-row" onSubmit={applyPromo}>
                <input
                  type="text"
                  placeholder="Promo code"
                  aria-label="Promo code"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                />
                <button type="submit">Apply</button>
              </form>
            )}
            {promoError && <p className="promo-error">{promoError}</p>}

            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-row discount">
                <span>Discount</span>
                <span>−{formatINR(discount)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Insured shipping</span>
              <span>{shipping === 0 ? "Complimentary" : formatINR(shipping)}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <strong>{formatINR(total)}</strong>
            </div>

            <button type="button" className="btn btn-gold btn-block" onClick={startCheckout}>
              Proceed to Checkout
            </button>
            <p className="drawer-note">7-day easy returns · Free shipping over {formatINR(site.freeShippingThreshold)}</p>
          </div>
        )}

        {/* ---------- Footer: checkout ---------- */}
        {step === "checkout" && items.length > 0 && (
          <div className="drawer-foot">
            <div className="summary-row">
              <span>Total ({count} {count === 1 ? "piece" : "pieces"})</span>
              <strong>{formatINR(total)}</strong>
            </div>
            <button type="submit" form="checkout-form" className="btn btn-gold btn-block">
              Place Order · {formatINR(total)}
            </button>
            <p className="drawer-note">Insured delivery in 3–5 working days</p>
          </div>
        )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function Field({ label, value, onChange, error, type = "text", autoComplete }) {
  const id = `co-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        className={error ? "invalid" : ""}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
