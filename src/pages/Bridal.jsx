import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import ProductCard from "../components/ProductCard";
import { useShop } from "../store";
import { EASE } from "../motion";
import { BRIDAL_TYPES, getBridalType } from "../data/products";
import { Search, Close, ArrowRight } from "../components/icons";

const PRICE_FILTERS = [
  { id: "all", label: "All prices", test: () => true },
  { id: "under-1500", label: "Under ₹1,500", test: (p) => p.price < 1500 },
  { id: "mid", label: "₹1,500 – ₹2,500", test: (p) => p.price >= 1500 && p.price <= 2500 },
  { id: "over-2500", label: "Above ₹2,500", test: (p) => p.price > 2500 },
];

const SORTS = [
  { id: "featured", label: "Sort: Featured" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "rating", label: "Top Rated" },
  { id: "name", label: "Name: A to Z" },
];

export default function Bridal() {
  const { products } = useShop();
  const [type, setType] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [price, setPrice] = useState("all");

  const bridal = useMemo(() => products.filter((p) => p.category === "Bridal"), [products]);
  const countType = (name) => bridal.filter((p) => getBridalType(p) === name).length;

  const list = useMemo(() => {
    let out = type === "All" ? bridal : bridal.filter((p) => getBridalType(p) === type);

    const q = query.trim().toLowerCase();
    if (q) {
      out = out.filter((p) => [p.name, p.category, p.note, p.material].join(" ").toLowerCase().includes(q));
    }

    const pf = PRICE_FILTERS.find((f) => f.id === price) || PRICE_FILTERS[0];
    out = out.filter(pf.test);

    const sorted = [...out];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }
    return sorted;
  }, [bridal, type, query, price, sort]);

  const activeFilters = type !== "All" || query.trim() !== "" || price !== "all" || sort !== "featured";

  const resetAll = () => {
    setType("All");
    setQuery("");
    setSort("featured");
    setPrice("all");
  };

  return (
    <div className="page band-wine page-wine">
      <div className="band-ivory page-head-band">
        <div className="container">
          <div className="page-head">
            <img
              className="bridal-crest bridal-crest--head"
              src={`${import.meta.env.BASE_URL}images/logo-red.png`}
              alt="ZARMAHÉ Jewellery"
            />
            <div className="crumb">
              <Link to="/">Home</Link>
              <i>✦</i>
              <span>Bridal Collection</span>
            </div>
            <h1>
              The <em>bridal</em> collection
            </h1>
            <p>
              Necklace sets, jhumki, chooda and tikka — handcrafted kundan and polki for the wedding week. Flat 40% off
              on every bridal piece.
            </p>
            <div className="rule" />
          </div>
        </div>
      </div>

      <div className="container">
        <div className="tools">
          <div className="chips" role="tablist" aria-label="Filter by bridal type">
            {["All", ...BRIDAL_TYPES].map((name) => (
              <button
                key={name}
                type="button"
                className={`chip ${type === name ? "active" : ""}`}
                onClick={() => setType(name)}
              >
                {name} ({name === "All" ? bridal.length : countType(name)})
              </button>
            ))}
          </div>

          <div className="tools-row">
            <div className="tools-right" style={{ width: "100%" }}>
              <div className="search-box">
                <Search />
                <input
                  type="text"
                  placeholder="Search bridal pieces…"
                  aria-label="Search bridal pieces"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    style={{ background: "transparent", border: 0, color: "var(--muted)", display: "inline-flex", padding: 2 }}
                  >
                    <Close style={{ width: 14, height: 14 }} />
                  </button>
                )}
              </div>
              <select className="select" aria-label="Filter by price" value={price} onChange={(e) => setPrice(e.target.value)}>
                {PRICE_FILTERS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
              <select className="select" aria-label="Sort pieces" value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="results-line">
            <span>
              Showing {list.length} {list.length === 1 ? "piece" : "pieces"} in the Bridal Collection
            </span>
            {activeFilters && (
              <button type="button" onClick={resetAll}>
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {list.length > 0 ? (
          <div className="product-grid" style={{ paddingBottom: 90 }}>
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  className="reveal"
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.5, ease: EASE, delay: (i % 4) * 0.05 }}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            className="empty"
            style={{ marginBottom: 90 }}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <h3>No bridal pieces found</h3>
            <p>We could not find anything that matches those filters. Try something else — or view the full bridal collection.</p>
            <button type="button" className="btn btn-gold" onClick={resetAll}>
              View All Bridal Pieces
            </button>
          </motion.div>
        )}

        <div className="section-foot" style={{ paddingBottom: 70 }}>
          <Link to="/collections" className="link-arrow">
            Browse everyday pieces <ArrowRight style={{ width: 15, height: 15 }} />
          </Link>
        </div>
      </div>
    </div>
  );
}
