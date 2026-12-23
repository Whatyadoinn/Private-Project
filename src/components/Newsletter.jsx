import { useState } from "react";
import { useShop } from "../store";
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

          {done ? (
            <div className="nl-success">
              <Check style={{ width: 20, height: 20, display: "inline", verticalAlign: "-3px", marginRight: 10 }} />
              Welcome to the Inner Circle. Check your inbox for your code.
            </div>
          ) : (
            <form className="nl-form" onSubmit={submit} noValidate>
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
            </form>
          )}
          {error && <p className="field-error" style={{ marginTop: 14 }}>{error}</p>}
          <p className="nl-note">No spam. Unsubscribe at any time.</p>
        </div>
      </div>
    </section>
  );
}
