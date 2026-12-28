import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const KEY = "zarmahe_cookie_consent";

export default function CookieBanner() {
  const [choice, setChoice] = useState(() => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!choice) setOpen(true);
  }, [choice]);

  const decide = (value) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    setChoice(value);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="cookie-banner" role="dialog" aria-label="Cookie consent">
      <div className="cookie-banner-inner">
        <p>
          We use essential cookies to keep you signed in and remember your cart. Non-essential cookies are off
          unless you accept them. Read our <Link to="/cookies">Cookie Policy</Link>.
        </p>
        <div className="cookie-banner-actions">
          <button type="button" className="btn btn-outline" onClick={() => decide("rejected")}>
            Reject non-essential
          </button>
          <button type="button" className="btn btn-gold" onClick={() => decide("accepted")}>
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}