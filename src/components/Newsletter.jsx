import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "../store";
import { EASE } from "../motion";
import { Check } from "./icons";

export default function Newsletter() {
  const { subscribeNewsletter } = useShop();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    subscribeNewsletter(email);
    setError("");
    setDone(true);
    setEmail("");
  };

  return (
    <section className="section" id="newsletter">
      <div className="container">
        <div className="newsletter">
          <div className="eyebrow">The Inner Circle</div>
          <h2>
            First to see our <em>new arrivals</em>
          </h2>
          <p>
            Private previews, wedding edit stories and 10% off your first order. One beautiful letter each month,
            never more.
          </p>

          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <motion.div
                key="done"
                className="nl-success"
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <Check style={{ width: 20, height: 20, display: "inline", verticalAlign: "-3px", marginRight: 10 }} />
                Welcome to the Inner Circle. Check your inbox for your code.
              </motion.div>
            ) : (
              <motion.form
                key="form"
                className="nl-form"
                onSubmit={submit}
                noValidate
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <input
                  type="email"
                  className="nl-input"
                  placeholder="Your email address"
                  aria-label="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit" className="btn btn-gold">
                  Subscribe
                </button>
              </motion.form>
            )}
          </AnimatePresence>
          {error && <p className="field-error" style={{ marginTop: 14 }}>{error}</p>}
          <p className="nl-note">No spam. Unsubscribe at any time.</p>
        </div>
      </div>
    </section>
  );
}
