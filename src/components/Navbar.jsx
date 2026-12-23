import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useShop } from "../store";
import { formatINR } from "../data/products";
import { Diamond, Search, Heart, Bag, User, ArrowRight } from "./icons";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/collections", label: "Collections" },
  { to: "/about", label: "About" },
];

export default function Navbar() {
  const { count, wishlist, account, setDrawerOpen, products, site } = useShop();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const lock = menuOpen || searchOpen;
    document.body.style.overflow = lock ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
    setQuery("");
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => [p.name, p.category, p.note, p.material].join(" ").toLowerCase().includes(q))
      .slice(0, 6);
  }, [query, products]);

  const solid = scrolled || !isHome;

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    navigate(q ? `/collections?q=${encodeURIComponent(q)}` : "/collections");
  };

  return (
    <>
      <header className="site-header">
        <div className="announce" style={{ marginTop: scrolled ? "-34px" : "0" }}>
          {site.announcement.line} <span className="hide-sm">✦</span>
          <span className="hide-sm">{site.announcement.right}</span>
          {site.announcement.code && (
            <>
              <span className="hide-sm"> · Use code</span> <b>{site.announcement.code}</b>{" "}
              <span className="hide-sm">{site.announcement.note}</span>
            </>
          )}
        </div>
        <nav className={`nav ${solid ? "scrolled" : ""}`} aria-label="Main">
          <div className="nav-inner">
            <Link to="/" className="brand" aria-label="ZARMAHÉ home">
              <Diamond />
              <span>
                ZARMAH<em>É</em>
              </span>
            </Link>

            <ul className="nav-links">
              {LINKS.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="nav-actions">
              <button type="button" className="icon-btn" aria-label="Search jewellery" onClick={() => setSearchOpen(true)}>
                <Search />
              </button>
              <Link to="/account" className="icon-btn" aria-label={account ? `Account, signed in as ${account.name}` : "Sign in"}>
                <User />
                {account && <span className="online-dot" />}
              </Link>
              <Link to="/wishlist" className="icon-btn" aria-label={`Wishlist, ${wishlist.length} saved`}>
                <Heart filled={wishlist.length > 0} />
                {wishlist.length > 0 && <span className="badge-count">{wishlist.length}</span>}
              </Link>
              <button type="button" className="icon-btn" aria-label={`Shopping bag, ${count} items`} onClick={() => setDrawerOpen(true)}>
                <Bag />
                {count > 0 && <span className="badge-count">{count}</span>}
              </button>
              <button
                type="button"
                className={`burger ${menuOpen ? "open" : ""}`}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span />
                <span />
                <span />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <div className={`mobile-menu ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        {[...LINKS, { to: "/wishlist", label: "Wishlist" }, { to: "/account", label: account ? "My Account" : "Sign In" }].map((l, i) => (
          <Link
            key={l.to}
            to={l.to}
            className="m-link"
            style={{ transitionDelay: `${menuOpen ? 80 + i * 60 : 0}ms` }}
            onClick={() => setMenuOpen(false)}
          >
            <span>0{i + 1}</span>
            {l.label}
          </Link>
        ))}
        <div className="mobile-menu-foot">Amritsar · Ludhiana · Worldwide delivery</div>
      </div>

      {/* Search overlay */}
      {searchOpen && (
        <div className="search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="search-panel" onClick={(e) => e.stopPropagation()}>
            <form className="search-row" onSubmit={submitSearch}>
              <Search />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search jhumki, chooda, kundan…"
                aria-label="Search jewellery"
              />
              <button type="button" className="search-close" onClick={() => setSearchOpen(false)}>
                Esc
              </button>
            </form>

            {!query.trim() && (
              <>
                <p className="search-hint">Popular searches</p>
                <div className="chips" style={{ marginTop: 12 }}>
                  {["Kundan", "Jhumki", "Chooda", "Tikka", "Polki"].map((s) => (
                    <button key={s} type="button" className="chip" onClick={() => setQuery(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}

            {query.trim() && (
              <div className="search-results">
                {results.length === 0 && (
                  <div className="search-empty">
                    No pieces match “{query}”. Press Enter to see all collections.
                  </div>
                )}
                {results.map((p) => (
                  <Link key={p.id} to={`/product/${p.id}`} className="search-result" onClick={() => setSearchOpen(false)}>
                    <img src={p.image} alt="" />
                    <div>
                      <strong>{p.name}</strong>
                      <span>{p.category}</span>
                    </div>
                    <b>{formatINR(p.price)}</b>
                  </Link>
                ))}
                {results.length > 0 && (
                  <button type="button" className="link-arrow" style={{ marginTop: 16, background: "transparent", alignSelf: "flex-start" }} onClick={submitSearch}>
                    See all results <ArrowRight style={{ width: 15, height: 15 }} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
