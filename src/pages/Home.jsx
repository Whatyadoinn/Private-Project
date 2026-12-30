import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Reveal from "../components/Reveal";
import { EASE, fadeUpItem, staggerParent, testimonialSlide } from "../motion";
import ProductCard from "../components/ProductCard";
import Newsletter from "../components/Newsletter";
import { getAllImages } from "../data/products";
import { useShop } from "../store";
import {
  ArrowRight,
  ArrowLeft,
  Diamond,
  Gem,
  Hand,
  Shield,
  Sparkle,
  Truck,
  Star,
} from "../components/icons";

const ICONS = { truck: Truck, shield: Shield, gem: Gem, sparkle: Sparkle };

export default function Home() {
  const images = getAllImages();
  const { products, categories, site } = useShop();
  const daily = products.filter((p) => p.category !== "Bridal");
  const loved = daily.filter((p) => p.bestseller);
  const bestsellers = [...loved, ...daily.filter((p) => !p.bestseller)].slice(0, 4);
  const bridal = products.filter((p) => p.category === "Bridal");
  const bridalPicks = [...bridal.filter((p) => p.bestseller), ...bridal.filter((p) => !p.bestseller)].slice(0, 4);

  const heroRef = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["-4%", "8%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-16%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="hero" ref={heroRef}>
        <motion.div
          className="hero-bg"
          style={{ backgroundImage: `url(${images.hero})`, y: reduce ? 0 : bgY }}
          initial={reduce ? false : { scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: EASE }}
        />
        <div className="hero-overlay" />
        <div className="container">
          <motion.div
            className="hero-content"
            style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
            variants={staggerParent}
            initial={reduce ? false : "hidden"}
            animate="show"
          >
            <motion.div className="eyebrow" variants={fadeUpItem}>
              Heritage Jewellery · Inspired by Punjab
            </motion.div>
            <motion.h1 className="hero-title" variants={fadeUpItem}>
              Royal roots,
              <em>modern craft.</em>
            </motion.h1>
            <motion.div className="hero-script" variants={fadeUpItem}>
              handcrafted in amritsar
            </motion.div>
            <motion.p className="hero-sub" variants={fadeUpItem}>
              Rooted in Punjab's rich heritage, we bring timeless craftsmanship to life through handcrafted gold,
              pearl and crystal jewellery — light pieces made for every day.
            </motion.p>
            <motion.div className="hero-actions" variants={fadeUpItem}>
              <Link to="/collections" className="btn btn-gold">
                Shop Dailywear
              </Link>
              <Link to="/bridal" className="btn btn-outline">
                Bridal Collection
              </Link>
            </motion.div>
            <motion.div className="hero-badges" variants={fadeUpItem}>
              <span className="hero-badge">
                <Diamond /> Flat 40% Off
              </span>
              <span className="hero-badge">
                <Gem /> Everyday Gold
              </span>
              <span className="hero-badge">
                <Hand /> Hand-finished in Amritsar
              </span>
            </motion.div>
          </motion.div>
        </div>
        <div className="hero-scroll">Scroll</div>
      </section>

      {/* ---------- MARQUEE ---------- */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...site.marquee, ...site.marquee].map((text, i) => (
            <span className="marquee-item" key={i}>
              {text} <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      {/* ---------- CATEGORIES + BESTSELLERS (ivory band) ---------- */}
      <div className="band-ivory home-ivory">
      <section className="section cat-band" id="collections">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="eyebrow">Timeless Collections</div>
              <h2 className="section-title">
                Find your <em>forever piece</em>
              </h2>
              <p className="section-sub">
                Necklaces, earrings, bracelets, rings and the bridal collection — one standard of craft. Every piece
                is designed in-house and finished by hand.
              </p>
            </div>
          </Reveal>

          <div className="cat-grid cat-grid-arch">
            {categories.map((cat, i) => (
              <Reveal key={cat.name} delay={i * 90}>
                <Link
                  to={cat.name === "Bridal" ? "/bridal" : `/collections?cat=${cat.name}`}
                  className="cat-arch"
                  aria-label={`Shop ${cat.name}`}
                >
                  <span className="cat-arch-media">
                    <img src={cat.image} alt={cat.name} loading="lazy" />
                    <span className="cat-arch-index">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="cat-arch-body">
                    <h3>{cat.name}</h3>
                    <span>{cat.tagline}</span>
                    <em>
                      Explore <ArrowRight style={{ width: 12, height: 12 }} />
                    </em>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- BESTSELLERS ---------- */}
      <section className="section best-band">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="eyebrow">Flat 40% Off · Most Loved</div>
              <h2 className="section-title">
                The pieces everyone <em>asks about</em>
              </h2>
              <p className="section-sub">Our bestsellers, now 40% off — chosen by the women who wear them every day.</p>
            </div>
          </Reveal>
          <div className="product-grid">
            {bestsellers.map((p, i) => (
              <Reveal key={p.id} delay={i * 80}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <div className="section-foot">
            <Link to="/collections" className="link-arrow">
              View all pieces <ArrowRight style={{ width: 15, height: 15 }} />
            </Link>
          </div>
        </div>
      </section>
      </div>

      {/* ---------- LOOKBOOK ---------- */}
      <section className="section lookbook">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="eyebrow">The Everyday Edit</div>
              <h2 className="section-title">
                A jewel for <em>every day</em>
              </h2>
              <p className="section-sub">
                Fine chains, pearls and small gold pieces chosen for work days, weekends and everything between.
              </p>
            </div>
          </Reveal>
          <div className="lookbook-grid">
            {[
              {
                img: images.editorial,
                script: "for the collar",
                title: "Necklaces & Pendants",
                text: "Pearls · Chains · Crystal",
                to: "/collections?cat=Necklaces",
              },
              {
                img: images.hands,
                script: "for the wrist",
                title: "Bracelets",
                text: "Gold links · Rose gold · Crystals",
                to: "/collections?cat=Bracelets",
                tall: true,
              },
              {
                img: images.brooch,
                script: "for the ears",
                title: "Earrings",
                text: "Hoops · Studs · Drops",
                to: "/collections?cat=Earrings",
              },
            ].map((card, i) => (
              <Reveal key={card.title} delay={i * 110}>
                <Link
                  to={card.to}
                  className={`lookbook-card ${card.tall ? "tall" : ""}`}
                  aria-label={card.title}
                >
                  <img src={card.img} alt={card.title} loading="lazy" />
                  <span className="lookbook-shade" />
                  <div className="lookbook-info">
                    <span className="script-line">{card.script}</span>
                    <h3>{card.title}</h3>
                    <span>{card.text}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- EDITORIAL / ATELIER ---------- */}
      <section className="section band-ivory editorial-band">
        <div className="container">
          <div className="editorial">
            <Reveal className="editorial-media">
              <div className="editorial-frame" />
              <img src={images.editorial} alt="Handcrafted chains in the ZARMAHÉ atelier" loading="lazy" />
              <div className="editorial-tag">
                <strong>40+</strong>
                <span>Years of craft</span>
              </div>
            </Reveal>
            <Reveal className="editorial-body" delay={120}>
              <div className="eyebrow">From Royal Roots to Modern Craft</div>
              <h2 className="section-title">
                Made slowly, <em>worn forever</em>
              </h2>
              <p>
                Our workshop sits in the old jewellers' lanes of Amritsar, where the same families have shaped gold
                for generations. The timeless grandeur of Punjabi royalty lives in every piece we make.
              </p>
              <ul className="feature-list">
                <li>
                  <Hand />
                  <div>
                    <b>Hand-finishing</b>
                    <small>Every stone, setting and pearl drop is finished by a master artisan.</small>
                  </div>
                </li>
                <li>
                  <Gem />
                  <div>
                    <b>Craft you can trust</b>
                    <small>Kundan, polki and semi-precious stones, checked and certified by hand.</small>
                  </div>
                </li>
                <li>
                  <Shield />
                  <div>
                    <b>Care, year after year</b>
                    <small>Free cleaning and re-plating for the first year, so your set stays as new.</small>
                  </div>
                </li>
              </ul>
              <Link to="/about" className="link-arrow">
                Meet the House <ArrowRight style={{ width: 15, height: 15 }} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- HERITAGE BAND ---------- */}
      <section className="heritage">
        <div className="hero-bg" style={{ backgroundImage: `url(${images.bride})` }} />
        <div className="hero-overlay" />
        <Reveal className="heritage-content">
          <div className="script-accent">the bridal edit</div>
          <div className="eyebrow">The Bridal Collection</div>
          <h2 className="section-title">
            Made for your <em>biggest day</em>
          </h2>
          <p className="section-sub" style={{ marginBottom: 30 }}>
            Kundan, polki, chooda and tikka — the full bridal collection now sits right here on the main site.
          </p>
          <Link to="/bridal" className="btn btn-outline">
            Explore the Bridal Collection
          </Link>
        </Reveal>
      </section>

      {/* ---------- BRIDAL COLLECTION (wine red band) ---------- */}
      <section className="section band-wine bridal-home" id="bridal">
        <div className="container">
          <Reveal>
            <img
              className="bridal-crest"
              src={`${import.meta.env.BASE_URL}images/logo-red.png`}
              alt="ZARMAHÉ Jewellery"
              loading="lazy"
            />
            <div className="section-head">
              <div className="eyebrow">Inside the Main Store</div>
              <h2 className="section-title">
                The <em>bridal</em> collection
              </h2>
              <p className="section-sub">
                Necklace sets, jhumki, chooda and tikka — handcrafted kundan and polki for the wedding week, now
                part of this store.
              </p>
            </div>
          </Reveal>
          <div className="product-grid">
            {bridalPicks.map((p, i) => (
              <Reveal key={p.id} delay={i * 80}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <div className="section-foot">
            <Link to="/bridal" className="link-arrow">
              View all {bridal.length} bridal pieces <ArrowRight style={{ width: 15, height: 15 }} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- PROMISE ---------- */}
      <section className="section band-ivory promise-band">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="eyebrow">The ZARMAHÉ Promise</div>
              <h2 className="section-title">
                Luxury, <em>without the worry</em>
              </h2>
            </div>
          </Reveal>
          <div className="promise-grid">
            {site.promises.map((pr, i) => {
              const Icon = ICONS[pr.icon] || Sparkle;
              return (
                <Reveal key={`${pr.title}-${i}`} delay={i * 80}>
                  <div className="promise-item">
                    <div className="promise-icon">
                      <Icon />
                    </div>
                    <h3>{pr.title}</h3>
                    <p>{pr.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- TESTIMONIALS ---------- */}
      <Testimonials />

      {/* ---------- NEWSLETTER ---------- */}
      <Newsletter />
    </>
  );
}

function Testimonials() {
  const { site } = useShop();
  const list = site.testimonials;
  const [slide, setSlide] = useState({ index: 0, dir: 1 });
  const total = list.length;

  useEffect(() => {
    if (total === 0) return undefined;
    setSlide((s) => (s.index >= total ? { index: 0, dir: s.dir } : s));
    const t = setInterval(() => setSlide((s) => ({ index: (s.index + 1) % total, dir: 1 })), 7000);
    return () => clearInterval(t);
  }, [total]);

  if (total === 0) return null;
  const safeIndex = slide.index % total;
  const dir = slide.dir;
  const current = list[safeIndex];

  const goTo = (next) =>
    setSlide((s) => {
      const wrapped = (next + total) % total;
      const forward = next === s.index + 1 || (s.index === total - 1 && wrapped === 0);
      return { index: wrapped, dir: forward ? 1 : -1 };
    });

  const initials = current.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <section className="section testi-section">
      <div className="container">
        <Reveal>
          <div className="section-head">
            <div className="eyebrow">Kind Words</div>
            <h2 className="section-title">
              Loved by <em>our customers</em>
            </h2>
          </div>
        </Reveal>
        <Reveal>
          <div className="testi">
            <span className="testi-quote-mark">“</span>
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                className="testi-slide"
                key={safeIndex}
                custom={dir}
                variants={testimonialSlide}
                initial="enter"
                animate="center"
                exit="exit"
              >
              <div className="testi-stars" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} style={{ width: 13, height: 13, display: "inline", margin: "0 2px" }} />
                ))}
              </div>
              <p className="testi-text">{current.quote}</p>
              <div className="testi-author">
                <span className="testi-medallion" aria-hidden="true">
                  {initials}
                </span>
                <div>
                  <div className="testi-name">{current.name}</div>
                  <div className="testi-role">{current.role}</div>
                </div>
              </div>
              </motion.div>
            </AnimatePresence>
            <div className="testi-nav">
              <button
                type="button"
                className="testi-arrow"
                aria-label="Previous testimonial"
                onClick={() => goTo(safeIndex - 1)}
              >
                <ArrowLeft style={{ width: 16, height: 16 }} />
              </button>
              <div className="dots">
                {list.map((t, i) => (
                  <button
                    key={`${t.name}-${i}`}
                    type="button"
                    className={`dot ${i === safeIndex ? "active" : ""}`}
                    aria-label={`Show testimonial ${i + 1}`}
                    onClick={() => goTo(i)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="testi-arrow"
                aria-label="Next testimonial"
                onClick={() => goTo(safeIndex + 1)}
              >
                <ArrowRight style={{ width: 16, height: 16 }} />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
