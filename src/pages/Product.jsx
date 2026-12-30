import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "../store";
import { getRelated, formatINR } from "../data/products";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import { ArrowRight, Check, Heart, Shield, Star, Truck } from "../components/icons";

export default function Product() {
  const { id } = useParams();
  const { addToCart, toggleWishlist, wishlist, products, site } = useShop();
  const product = products.find((p) => p.id === id);

  const [size, setSize] = useState("Default");
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [openAcc, setOpenAcc] = useState(0);

  useEffect(() => {
    setSize(product && product.sizes && product.sizes.length ? product.sizes[Math.floor(product.sizes.length / 2)] : "Default");
    setQty(1);
    setActiveImg(0);
    setOpenAcc(0);
  }, [id, product]);

  if (!product) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty" style={{ marginTop: 40, marginBottom: 90 }}>
            <h3>Piece not found</h3>
            <p>This piece may have moved or sold out. Explore the full collection instead.</p>
            <Link to="/collections" className="btn btn-gold">
              View All Pieces
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const images = [product.image, ...(product.more || [])].filter(Boolean);
  const wished = wishlist.includes(product.id);
  const badgeText = product.badge || (product.isNew ? "New" : "");
  const savings = product.compareAt ? product.compareAt - product.price : 0;
  const related = getRelated(product, products);
  const stock = Number(product.stock) || 0;
  const lowStock = stock <= 5;
  const soldOut = stock <= 0;
  const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : null;
  const specs = Array.isArray(product.specs) ? product.specs : [];
  const isBridal = product.category === "Bridal";

  const accordion = [
    { title: "Details", body: product.description },
    {
      title: "Materials & Care",
      body: `${product.material}. ${product.care}`,
    },
    {
      title: "Shipping & Returns",
      body: `Free insured shipping on orders over ${formatINR(site.freeShippingThreshold)}; otherwise a flat ${formatINR(site.shippingFee)}. Every piece is dispatched from our Amritsar workshop in 1–2 working days and arrives in 2–5 working days. Returns are free within 7 days in original condition.`,
    },
    {
      title: "Certificate",
      body: "Each ZARMAHÉ piece ships with an authenticity card from our head artisan and a care guide. Every stone is checked by hand before it is boxed.",
    },
  ];

  return (
    <div className={`page ${isBridal ? "band-wine page-wine" : ""}`}>
      <div className="container">
        {isBridal && (
          <img
            className="bridal-crest bridal-crest--pdp"
            src={`${import.meta.env.BASE_URL}images/logo-red.png`}
            alt="ZARMAHÉ Jewellery"
          />
        )}
        <div className="crumb" style={{ justifyContent: "flex-start" }}>
          <Link to="/">Home</Link>
          <i>✦</i>
          <Link to={isBridal ? "/bridal" : "/collections"}>{product.category}</Link>
          <i>✦</i>
          <span>{product.name}</span>
        </div>

        <div className="pdp" style={{ paddingBottom: 90 }}>
          {/* ---------- Media ---------- */}
          <div className="pdp-media">
            <div className="pdp-media-main">
              <AnimatePresence initial={false}>
                <motion.img
                  key={activeImg}
                  src={images[activeImg]}
                  alt={product.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                />
              </AnimatePresence>
              {badgeText && <span className="pdp-badge">{badgeText}</span>}
            </div>
            {images.length > 1 && (
              <div className="pdp-thumbs">
                {images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    className={i === activeImg ? "on" : ""}
                    onClick={() => setActiveImg(i)}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ---------- Info ---------- */}
          <div className="pdp-info">
            <span className="p-cat">{product.category}</span>
            <h1>{product.name}</h1>
            <div className="pdp-rating">
              <span className="p-stars">
                <Star style={{ width: 13, height: 13 }} /> {Number(product.rating || 0).toFixed(1)}
              </span>
              <span>·</span>
              <span>{product.reviews || 0} reviews</span>
              <span>·</span>
              <span>SKU {product.id.slice(0, 6).toUpperCase()}</span>
            </div>

            <div className="pdp-price-row">
              <span className="pdp-price">{formatINR(product.price)}</span>
              {product.compareAt && (
                <>
                  <span className="pdp-compare">{formatINR(product.compareAt)}</span>
                  <span className="pdp-save">Save {formatINR(savings)}</span>
                </>
              )}
            </div>

            <p className="pdp-desc">{product.description}</p>

            <div className="spec-row">
              {specs.map((s) => (
                <span className="spec" key={s}>
                  {s}
                </span>
              ))}
            </div>

            {sizes && (
              <div className="size-block">
                <div className="size-label">
                  <span>
                    {product.sizeLabel || "Size"}
                    {product.sizeUnit ? ` (${product.sizeUnit})` : ""}
                  </span>
                  <button type="button" onClick={() => setOpenAcc(2)}>
                    Size help
                  </button>
                </div>
                <div className="size-row">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`size-btn ${size === s ? "on" : ""}`}
                      onClick={() => setSize(s)}
                      aria-pressed={size === s}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {product.sizeHelp && <p className="size-help">{product.sizeHelp}</p>}
              </div>
            )}

            <div className="buy-row">
              <div className="qty" aria-label="Quantity">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  −
                </button>
                <span>{qty}</span>
                <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(9, q + 1))}>
                  +
                </button>
              </div>
              <button type="button" className="btn btn-gold" disabled={soldOut} onClick={() => addToCart(product.id, size, qty)}>
                {soldOut ? "Sold Out" : `Add to Bag · ${formatINR(product.price * qty)}`}
              </button>
              <button
                type="button"
                className={`wish-btn ${wished ? "on" : ""}`}
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={wished}
              >
                <Heart filled={wished} /> {wished ? "Saved" : "Save"}
              </button>
            </div>

            <span className="stock-note">
              <span className={`stock-dot ${lowStock ? "low" : ""}`} />
              {soldOut
                ? "Sold out — new pieces are on the bench"
                : lowStock
                  ? `Only ${stock} left — made in small batches`
                  : `In stock · ${stock} available`}
            </span>

            <div className="accordion">
              {accordion.map((a, i) => (
                <div className={`acc-item ${openAcc === i ? "open" : ""}`} key={a.title}>
                  <button
                    type="button"
                    className="acc-head"
                    aria-expanded={openAcc === i}
                    onClick={() => setOpenAcc(openAcc === i ? -1 : i)}
                  >
                    {a.title}
                    <i>+</i>
                  </button>
                  <AnimatePresence initial={false}>
                    {openAcc === i && (
                      <motion.div
                        className="acc-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <div>{a.body}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            <div className="trust-row">
              <div>
                <Truck /> Insured shipping
              </div>
              <div>
                <Shield /> Lifetime care
              </div>
              <div>
                <Check /> 7-day returns
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Related ---------- */}
        {related.length > 0 && (
          <section style={{ paddingBottom: 100 }}>
            <div className="section-head" style={{ marginBottom: 40 }}>
              <div className="eyebrow">Complete the look</div>
              <h2 className="section-title">
                You may also <em>love</em>
              </h2>
            </div>
            <div className="product-grid">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 70}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
            <div className="section-foot">
              <Link to={isBridal ? "/bridal" : "/collections"} className="link-arrow">
                {isBridal ? "Browse all bridal pieces" : "Browse all pieces"} <ArrowRight style={{ width: 15, height: 15 }} />
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
