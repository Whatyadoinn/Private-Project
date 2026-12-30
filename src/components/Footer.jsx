import { Link } from "react-router-dom";
import useWineRoute from "../useWineRoute";
import { Instagram, Facebook, Pinterest, Mail, Phone, Pin } from "./icons";

const LOGO_MARK = `${import.meta.env.BASE_URL}images/logo-mark-blue.png`;

export default function Footer() {
  const wine = useWineRoute();
  return (
    <footer className={`footer ${wine ? "footer-wine" : ""}`}>
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <img className="brand-mark" src={LOGO_MARK} alt="" />
              <span>
                ZARMAH<em>É</em>
              </span>
            </Link>
            <span className="brand-script">Heritage Jewellery Inspired by Punjab</span>
            <p>
              Heritage jewellery inspired by Punjab. Handcrafted gold-plated, pearl and crystal pieces made for every
              day, with a bridal collection for the big day.
            </p>
            <div className="socials">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook />
              </a>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer" aria-label="Pinterest">
                <Pinterest />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li>
                <Link to="/collections">All Pieces</Link>
              </li>
              <li>
                <Link to="/collections?cat=Necklaces">Necklaces</Link>
              </li>
              <li>
                <Link to="/collections?cat=Earrings">Earrings</Link>
              </li>
              <li>
                <Link to="/collections?cat=Bracelets">Bracelets</Link>
              </li>
              <li>
                <Link to="/collections?cat=Rings">Rings</Link>
              </li>
              <li>
                <Link to="/bridal">Bridal Collection</Link>
              </li>
              <li>
                <Link to="/wishlist">Wishlist</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>The House</h4>
            <ul>
              <li>
                <Link to="/about">Our Story</Link>
              </li>
              <li>
                <Link to="/about">Craftsmanship</Link>
              </li>
              <li>
                <Link to="/collections">Flat 40% Off</Link>
              </li>
              <li>
                <Link to="/account">Sign In / Create Account</Link>
              </li>
              <li>7-Day Returns</li>
              <li>Free Shipping Over ₹2,500</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Client Concierge</h4>
            <ul>
              <li>
                <a href="mailto:concierge@zarmahe.example">
                  <Mail style={{ width: 15, height: 15, display: "inline", marginRight: 8, verticalAlign: "-2px", color: "var(--gold-2)" }} />
                  concierge@zarmahe.example
                </a>
              </li>
              <li>
                <a href="tel:+911832345678">
                  <Phone style={{ width: 15, height: 15, display: "inline", marginRight: 8, verticalAlign: "-2px", color: "var(--gold-2)" }} />
                  +91 183 234 5678
                </a>
              </li>
              <li>
                <Pin style={{ width: 15, height: 15, display: "inline", marginRight: 8, verticalAlign: "-2px", color: "var(--gold-2)" }} />
                Hall Bazaar, Amritsar
              </li>
              <li>Mon – Sat · 10am to 7pm IST</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} ZARMAHÉ Heritage Jewellery. All rights reserved.</span>
          <span className="footer-legal">
            <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link> ·{" "}
            <Link to="/refund">Refund</Link> · <Link to="/cookies">Cookies</Link>
          </span>
          <span>
            ✦ Handcrafted in Amritsar · Inspired by Punjab · <Link to="/admin" style={{ color: "var(--gold-2)" }}>Admin</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
