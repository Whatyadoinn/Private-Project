import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";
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
  const loved = products.filter((p) => p.bestseller);
  const bestsellers = [...loved, ...products.filter((p) => !p.bestseller)].slice(0, 4);

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="hero">
        <div className="hero-bg" style={{ backgroundImage: `url(${images.hero})` }} />
        <div className="hero-overlay" />
        <div className="container">
          <div className="hero-content">
            <div className="eyebrow fade-up" style={{ animationDelay: "0.05s" }}>
              Heritage Jewellery · Inspired by Punjab
            </div>
            <h1 className="hero-title fade-up" style={{ animationDelay: "0.18s" }}>
              Royal roots,
              <em>modern craft.</em>
            </h1>
            <div className="hero-script fade-up" style={{ animationDelay: "0.28s" }}>
              handcrafted in amritsar
            </div>
            <p className="hero-sub fade-up" style={{ animationDelay: "0.38s" }}>
              Rooted in Punjab's rich heritage, we bring timeless craftsmanship to life through handcrafted kundan,
              polki and gold jewellery — made for the wedding day and every celebration after.
            </p>
            <div className="hero-actions fade-up" style={{ animationDelay: "0.46s" }}>
              <Link to="/collections" className="btn btn-gold">
                Explore the Wedding Collection
              </Link>
              <Link to="/about" className="btn btn-outline">
                Our Story
              </Link>
            </div>
            <div className="hero-badges fade-up" style={{ animationDelay: "0.6s" }}>
              <span className="hero-badge">
                <Diamond /> Flat 40% Off
              </span>
              <span className="hero-badge">
                <Gem /> Kundan &amp; Polki
              </span>
              <span className="hero-badge">
                <Hand /> Hand-finished in Amritsar
              </span>
            </div>
          </div>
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
                Necklace sets, earrings, bangles and tikka — one standard of craft. Every piece is designed in-house
                and finished by hand.
              </p>
            </div>
          </Reveal>

          <div className="cat-grid cat-grid-arch">
            {categories.map((cat, i) => (
              <Reveal key={cat.name} delay={i * 90}>
                <Link to={`/collections?cat=${cat.name}`} className="cat-arch" aria-label={`Shop ${cat.name}`}>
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
              <p className="section-sub">Our bestsellers, now 40% off — chosen by the brides who wear them every day.</p>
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
              <div className="eyebrow">The Bridal Lookbook</div>
              <h2 className="section-title">
                A jewel for <em>every ritual</em>
              </h2>
              <p className="section-sub">
                From the chooda on your wrists to the tikka on your parting — pieces chosen for each ceremony of the
                wedding week.
              </p>
            </div>
          </Reveal>
          <div className="lookbook-grid">
            {[
              {
                img: images.hero,
                script: "for the bride",
                title: "The Bridal Set",
                text: "Kundan · Polki · Pearls",
                to: "/collections?cat=Necklace%20Sets",
              },
              {
                img: images.hands,
                script: "for the chooda",
                title: "Bangles & Chooda",
                text: "Antique gold & red enamel",
                to: "/collections?cat=Bangles",
                tall: true,
              },
              {
                img: images.brooch,
                script: "for the parting",
                title: "Tikka & Kalire",
                text: "A crown for the big day",
                to: "/collections?cat=Tikka%20%26%20Kalire",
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
              <img src={images.editorial} alt="Handcrafted temple necklace in the ZARMAHÉ atelier" loading="lazy" />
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
                    <b>Care after the wedding</b>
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
        <div className="hero-bg" style={{ backgroundImage: `url(${images.herit})` }} />
        <div className="hero-overlay" />
        <Reveal className="heritage-content">
          <div className="script-accent">the bridal edit</div>
          <div className="eyebrow">Handcrafted for Weddings</div>
          <h2 className="section-title">
            Made for your <em>biggest day</em>
          </h2>
          <p className="section-sub" style={{ marginBottom: 30 }}>
            From a single bench in Hall Bazaar to homes across the world — the craft has not changed, only the hands
            it passes through.
          </p>
          <Link to="/collections" className="btn btn-outline">
            Explore the Wedding Collection
          </Link>
        </Reveal>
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
  const [index, setIndex] = useState(0);
  const total = list.length;

  useEffect(() => {
    if (total === 0) return undefined;
    setIndex((i) => (i >= total ? 0 : i));
    const t = setInterval(() => setIndex((i) => (i + 1) % total), 7000);
    return () => clearInterval(t);
  }, [total]);

  if (total === 0) return null;
  const safeIndex = index % total;
  const current = list[safeIndex];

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
              Loved by <em>every bride</em>
            </h2>
          </div>
        </Reveal>
        <Reveal>
          <div className="testi">
            <span className="testi-quote-mark">“</span>
            <div className="testi-slide" key={safeIndex}>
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
            </div>
            <div className="testi-nav">
              <button
                type="button"
                className="testi-arrow"
                aria-label="Previous testimonial"
                onClick={() => setIndex((i) => (i - 1 + total) % total)}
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
                    onClick={() => setIndex(i)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="testi-arrow"
                aria-label="Next testimonial"
                onClick={() => setIndex((i) => (i + 1) % total)}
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
